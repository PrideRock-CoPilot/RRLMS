#!/usr/bin/env node
/**
 * testing/run-e2e.mjs
 *
 * Runs the Playwright E2E suite against a freshly built frontend and a
 * disposable SQLite backend.
 *
 * Flags:
 *   --headed       Open Chromium so you can watch the tests run
 *   --debug        Pause on each action with Playwright Inspector
 *   --no-build     Skip the Vite build step (use an existing dist/)
 *   --spec <file>  Run a single spec file  e.g. --spec submission-workflow.spec.ts
 *
 * Usage:
 *   node testing/run-e2e.mjs
 *   node testing/run-e2e.mjs --headed
 *   node testing/run-e2e.mjs --no-build --spec admin-config.spec.ts
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import process from 'process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

// ─── ANSI helpers ────────────────────────────────────────────────────────────
const c = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', cyan: '\x1b[36m',
};
const bold   = (s) => `${c.bold}${s}${c.reset}`;
const dim    = (s) => `${c.dim}${s}${c.reset}`;
const red    = (s) => `${c.red}${s}${c.reset}`;
const green  = (s) => `${c.green}${s}${c.reset}`;
const yellow = (s) => `${c.yellow}${s}${c.reset}`;
const cyan   = (s) => `${c.cyan}${s}${c.reset}`;

const width = 70;

function banner(title) {
  const pad = Math.max(0, Math.floor((width - title.length - 2) / 2));
  console.log(`\n${cyan('─'.repeat(width))}`);
  console.log(cyan('│') + ' '.repeat(pad) + bold(title) + ' '.repeat(width - pad - title.length - 1) + cyan('│'));
  console.log(`${cyan('─'.repeat(width))}\n`);
}

function runCommand(label, cmd, args) {
  return new Promise((resolve) => {
    console.log(`${bold(cyan('▶'))} ${bold(label)}`);
    console.log(dim('─'.repeat(50)));
    const start = Date.now();
    const child = spawn(cmd, args, { cwd: ROOT, stdio: 'inherit', shell: true });
    child.on('close', (code) => {
      resolve({ code: code ?? 1, elapsed: ((Date.now() - start) / 1000).toFixed(1) });
    });
    child.on('error', (err) => {
      console.error(red(`  Error: ${err.message}`));
      resolve({ code: 1, elapsed: '0.0' });
    });
  });
}

// ─── Parse flags ─────────────────────────────────────────────────────────────
const args      = process.argv.slice(2);
const headed    = args.includes('--headed');
const debug     = args.includes('--debug');
const noBuild   = args.includes('--no-build');
const specIdx   = args.indexOf('--spec');
const specFile  = specIdx !== -1 ? args[specIdx + 1] : null;

// ─── Header ──────────────────────────────────────────────────────────────────
banner('RRLMS — E2E Tests (Playwright)');

console.log(`  ${dim('Specs:')}      tests/e2e/*.spec.ts`);
console.log(`  ${dim('Browser:')}    Chromium (1440×1080)`);
console.log(`  ${dim('Stack:')}      Vite build → SQLite temp DB → Python backend`);
console.log(`  ${dim('Auth:')}       Header-spoofed roles (admin, manager, analyst, compliance, etc.)`);
console.log(`  ${dim('Workers:')}    1 (serial execution)`);
if (headed)   console.log(`  ${yellow('Mode:')}       headed — browser will be visible`);
if (debug)    console.log(`  ${yellow('Mode:')}       debug — Playwright Inspector will pause on each action`);
if (specFile) console.log(`  ${yellow('Spec:')}       ${specFile}`);
if (noBuild)  console.log(`  ${yellow('Build:')}      skipped (--no-build)`);
console.log();

console.log(bold('  Spec coverage:'));
const specs = [
  { file: 'shell-navigation.spec.ts',       id: 'shell-nav-001',           covers: 'Sidebar, all routes, 404, alias redirect' },
  { file: 'dashboard-analytics.spec.ts',    id: 'dashboard-001',           covers: 'Dashboard metrics, pending approvals, analytics export' },
  { file: 'report-catalog.spec.ts',         id: 'catalog-001/002',         covers: 'Create/edit all tabs, deactivate, start submission' },
  { file: 'submission-queue.spec.ts',       id: 'submission-queue-001',    covers: 'Queue filters, CSV export' },
  { file: 'submission-workflow.spec.ts',    id: 'workflow-001/002',        covers: 'Tasks, artifacts, comments, role approvals, rejection' },
  { file: 'reports.spec.ts',                id: 'reports-001',             covers: 'Filter stability, report export + download' },
  { file: 'audit-approval-history.spec.ts', id: 'audit-001',               covers: 'Audit filters, stats, exports; approval history' },
  { file: 'admin-config.spec.ts',           id: 'admin-001',               covers: 'Dropdowns, holidays, roles, notifications, SLA, scan' },
  { file: 'email-templates.spec.ts',        id: 'email-001',               covers: 'Template CRUD, preview, HTML export' },
  { file: 'help-center.spec.ts',            id: 'smoke',                   covers: 'Help center renders, article navigation' },
  { file: 'help-demo-fullscreen.spec.ts',   id: 'smoke',                   covers: 'Fullscreen demo loads, playback controls' },
  { file: 'help-demo-presentation.spec.ts', id: 'smoke',                   covers: 'Presentation mode, standalone video studio' },
  { file: 'page-walkthrough-launcher.spec.ts', id: 'smoke',                covers: 'Per-page walkthrough launcher opens correct guide' },
];
for (const s of specs) {
  console.log(`    ${cyan('▸')} ${s.file.padEnd(40)} ${dim(s.id.padEnd(16))} ${dim(s.covers)}`);
}

console.log();
console.log(`  ${dim('On failure:')} screenshots + traces + videos → output/playwright/`);
console.log(`  ${dim('Report:')}     npm run test:e2e:report  (or: npx playwright show-report)`);
console.log();
console.log(dim('─'.repeat(width)));
console.log();

// ─── Step 1: Build ────────────────────────────────────────────────────────────
if (!noBuild) {
  console.log(`${bold(cyan('▶'))} ${bold('Step 1/2 — Vite production build')}`);
  console.log(dim('─'.repeat(50)));
  const buildStart = Date.now();
  const build = await runCommand('Building frontend…', 'npx', ['vite', 'build']);
  if (build.code !== 0) {
    console.log(bold(red(`\n  ✗  Build failed in ${build.elapsed}s. Fix build errors before running E2E.\n`)));
    process.exit(1);
  }
  console.log(green(`  ✓  Build complete in ${build.elapsed}s`));
  console.log();
} else {
  console.log(yellow(`  Skipping build (--no-build). Make sure dist/ is up to date.\n`));
}

// ─── Step 2: Playwright ──────────────────────────────────────────────────────
console.log(`${bold(cyan('▶'))} ${bold(noBuild ? 'Step 1/1' : 'Step 2/2')} — Playwright test run`);
console.log(dim('─'.repeat(50)));
console.log(dim('  The E2E stack will start automatically (SQLite + Python backend).'));
console.log(dim('  This typically takes 3–6 minutes for the full suite.\n'));

const playwrightArgs = ['playwright', 'test'];
if (headed) playwrightArgs.push('--headed');
if (debug)  playwrightArgs.push('--debug');
if (specFile) playwrightArgs.push(`tests/e2e/${specFile}`);

const e2eStart = Date.now();
const e2e = await runCommand('Running Playwright tests…', 'npx', playwrightArgs);
const e2eElapsed = ((Date.now() - e2eStart) / 1000).toFixed(1);

console.log();
console.log(dim('─'.repeat(width)));

if (e2e.code === 0) {
  console.log(`\n  ${bold(green('✓  All E2E tests passed.'))} ${dim(`(${e2eElapsed}s)`)}`);
  console.log(`  ${dim('View the HTML report:  npm run test:e2e:report')}\n`);
} else {
  console.log(`\n  ${bold(red('✗  E2E tests failed.'))} ${dim(`(${e2eElapsed}s)`)}`);
  console.log(`  ${dim('Artifacts saved to:    output/playwright/')}`);
  console.log(`  ${dim('View the HTML report:  npm run test:e2e:report')}`);
  console.log(`  ${dim('Open a trace file:     npx playwright show-trace <path>.zip')}\n`);
}

process.exit(e2e.code);
