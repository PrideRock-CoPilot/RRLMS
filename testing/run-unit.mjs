#!/usr/bin/env node
/**
 * testing/run-unit.mjs
 *
 * Runs all frontend unit tests:
 *   1. Vitest (.test.ts / .test.tsx) — jsdom environment
 *   2. Node test runner (.test.mjs)  — help-guide manifests, training mode,
 *                                      page-walkthrough launchers, transcript utils
 *
 * Usage:
 *   node testing/run-unit.mjs
 *   npm run test:unit  (vitest only — same as this script step 1)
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
const bold  = (s) => `${c.bold}${s}${c.reset}`;
const dim   = (s) => `${c.dim}${s}${c.reset}`;
const red   = (s) => `${c.red}${s}${c.reset}`;
const green = (s) => `${c.green}${s}${c.reset}`;
const cyan  = (s) => `${c.cyan}${s}${c.reset}`;

const width = 70;

function sectionBanner(title) {
  const pad = Math.max(0, Math.floor((width - title.length - 2) / 2));
  console.log(`\n${cyan('─'.repeat(width))}`);
  console.log(cyan('│') + ' '.repeat(pad) + bold(title) + ' '.repeat(width - pad - title.length - 1) + cyan('│'));
  console.log(`${cyan('─'.repeat(width))}\n`);
}

function runCommand(label, cmd, args, env = {}) {
  return new Promise((resolve) => {
    console.log(`${bold(cyan('▶'))} ${bold(label)}`);
    console.log(dim('─'.repeat(50)));
    const start = Date.now();
    const child = spawn(cmd, args, {
      cwd: ROOT,
      stdio: 'inherit',
      shell: true,
      env: { ...process.env, ...env },
    });
    child.on('close', (code) => {
      const elapsed = ((Date.now() - start) / 1000).toFixed(1);
      if (code === 0) {
        console.log(`\n  ${green('✓')} ${label} ${dim(`— ${elapsed}s`)}\n`);
      } else {
        console.log(`\n  ${red('✗')} ${label} ${dim(`— ${elapsed}s`)}\n`);
      }
      resolve({ label, code: code ?? 1, elapsed });
    });
    child.on('error', (err) => {
      console.error(red(`  Failed to start "${label}": ${err.message}`));
      resolve({ label, code: 1, elapsed: '0.0' });
    });
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────
sectionBanner('RRLMS — Frontend Unit Tests');

console.log(`  ${dim('Vitest files:')}  tests/unit/*.test.ts, tests/unit/*.test.tsx`);
console.log(`  ${dim('Node files:')}    tests/unit/*.test.mjs`);
console.log(`  ${dim('Environment:')}   jsdom (Vitest) / Node (mjs)`);
console.log();

console.log(bold('  Vitest test files:'));
const vitestFiles = [
  { file: 'valueCoercion.test.ts',         covers: 'Type guards: asString, asNumber, asBoolean, asRecord, etc.' },
  { file: 'display.test.ts',               covers: 'Workflow state labels, reporting-period display strings' },
  { file: 'approvalRuntimeDisplay.test.ts',covers: 'Badge generation, SLA status (NORMAL/AT_RISK/OVERDUE), due-date badges' },
  { file: 'submissionSla.test.ts',         covers: 'SLA priority ordering, badge CSS class resolution' },
  { file: 'dashboardMappers.test.ts',      covers: 'API response → DashboardSummary typed model' },
  { file: 'submissionQueueMappers.test.ts',covers: 'API row → SubmissionQueueRow with status, actor, SLA fields' },
  { file: 'startupSession.test.ts',        covers: 'Session initialisation state' },
];
for (const f of vitestFiles) {
  console.log(`    ${cyan('▸')} ${f.file.padEnd(36)} ${dim(f.covers)}`);
}

console.log();
console.log(bold('  Node test runner files:'));
const nodeFiles = [
  { file: 'help-guide.manifests.test.mjs',       covers: 'Manifest schema, required keys, no broken references' },
  { file: 'training-mode.test.mjs',               covers: 'Training state transitions' },
  { file: 'page-walkthrough-launchers.test.mjs',  covers: 'All launchers resolve to valid manifest keys' },
  { file: 'demoStudioTranscriptUtils.test.mjs',   covers: 'Transcript parsing, timestamp alignment, gap detection' },
];
for (const f of nodeFiles) {
  console.log(`    ${cyan('▸')} ${f.file.padEnd(42)} ${dim(f.covers)}`);
}

console.log();
console.log(dim('─'.repeat(width)));
console.log();

const results = [];

// Step 1: Vitest
results.push(await runCommand(
  'Vitest — jsdom unit tests',
  'npx', ['vitest', 'run'],
));

// Step 2: Node test runner — help guide + training
results.push(await runCommand(
  'Node test runner — help-guide manifests & training mode',
  'node', ['--test',
    'tests/unit/help-guide.manifests.test.mjs',
    'tests/unit/training-mode.test.mjs',
    'tests/unit/page-walkthrough-launchers.test.mjs',
  ],
));

// Step 3: Node test runner — transcript utils
results.push(await runCommand(
  'Node test runner — demo studio transcript utils',
  'node', ['--test', 'tests/unit/demoStudioTranscriptUtils.test.mjs'],
));

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log(dim('─'.repeat(width)));
console.log(bold('\n  Unit test results:\n'));
let anyFailed = false;
for (const r of results) {
  const mark = r.code === 0 ? green('✓ PASSED') : red('✗ FAILED');
  console.log(`    ${mark}  ${r.label} ${dim(`(${r.elapsed}s)`)}`);
  if (r.code !== 0) anyFailed = true;
}
console.log();

if (anyFailed) {
  console.log(bold(red('  ✗  Unit tests failed. See output above for details.\n')));
  process.exit(1);
} else {
  console.log(bold(green('  ✓  All unit tests passed.\n')));
  process.exit(0);
}
