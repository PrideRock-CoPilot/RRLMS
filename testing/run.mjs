#!/usr/bin/env node
/**
 * testing/run.mjs
 *
 * Master test runner — executes all suites in sequence and prints a
 * colour-coded summary table at the end.
 *
 * Usage:
 *   node testing/run.mjs              # all suites
 *   node testing/run.mjs --skip-e2e   # skip the slow Playwright suite
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import process from 'process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

// ─── ANSI helpers ────────────────────────────────────────────────────────────
const c = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  dim:    '\x1b[2m',
  red:    '\x1b[31m',
  green:  '\x1b[32m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  white:  '\x1b[37m',
  bgBlue: '\x1b[44m',
};

const bold   = (s) => `${c.bold}${s}${c.reset}`;
const dim    = (s) => `${c.dim}${s}${c.reset}`;
const red    = (s) => `${c.red}${s}${c.reset}`;
const green  = (s) => `${c.green}${s}${c.reset}`;
const yellow = (s) => `${c.yellow}${s}${c.reset}`;
const cyan   = (s) => `${c.cyan}${s}${c.reset}`;

// ─── Utilities ────────────────────────────────────────────────────────────────
function banner(title) {
  const width = 70;
  const pad = Math.max(0, Math.floor((width - title.length - 2) / 2));
  const line = '─'.repeat(width);
  console.log(`\n${cyan(line)}`);
  console.log(cyan('│') + ' '.repeat(pad) + bold(title) + ' '.repeat(width - pad - title.length - 1) + cyan('│'));
  console.log(`${cyan(line)}\n`);
}

function sectionHeader(label) {
  console.log(`\n${bold(cyan('▶'))} ${bold(label)}`);
  console.log(dim('─'.repeat(50)));
}

function printSummary(results) {
  const width = 70;
  const line  = '═'.repeat(width);

  console.log(`\n${bold(c.bgBlue + c.white + ' RRLMS TEST SUMMARY ' + c.reset)}`);
  console.log(bold(line));

  const labelW = 28;
  const statusW = 10;
  const timeW   = 10;

  const header = `  ${'Suite'.padEnd(labelW)}${'Result'.padEnd(statusW)}${'Time'.padEnd(timeW)}`;
  console.log(bold(header));
  console.log(dim('─'.repeat(width)));

  let anyFailed = false;
  for (const r of results) {
    const status = r.code === 0 ? green('PASSED') : red('FAILED');
    const time   = dim(`${(r.durationMs / 1000).toFixed(1)}s`);
    const label  = r.skipped ? dim(r.name) : r.name;
    const mark   = r.skipped ? dim('SKIPPED') : status;
    console.log(`  ${label.padEnd(labelW + (label !== r.name ? 9 : 0))}${mark.padEnd(statusW + 9)}${time}`);
    if (r.code !== 0 && !r.skipped) anyFailed = true;
  }

  console.log(bold(line));

  if (anyFailed) {
    console.log(`\n${bold(red('✗  One or more suites failed.'))} Review the output above for details.\n`);
  } else {
    console.log(`\n${bold(green('✓  All suites passed.'))}\n`);
  }

  return anyFailed ? 1 : 0;
}

// ─── Suite runner ─────────────────────────────────────────────────────────────
function runSuite(name, file) {
  return new Promise((resolve) => {
    sectionHeader(name);
    const start = Date.now();
    const child = spawn(
      process.execPath,        // node
      [join(__dirname, file)],
      { cwd: ROOT, stdio: 'inherit' }
    );
    child.on('close', (code) => {
      const durationMs = Date.now() - start;
      resolve({ name, code: code ?? 1, durationMs, skipped: false });
    });
    child.on('error', (err) => {
      console.error(red(`Failed to start ${name}: ${err.message}`));
      resolve({ name, code: 1, durationMs: Date.now() - start, skipped: false });
    });
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const skipE2e = process.argv.includes('--skip-e2e');

  banner('RRLMS Full Test Run');

  console.log(`  ${dim('Root:')}  ${ROOT}`);
  console.log(`  ${dim('Node:')}  ${process.version}`);
  if (skipE2e) console.log(`  ${yellow('--skip-e2e flag set — Playwright suite will be skipped')}`);
  console.log();

  const suites = [
    { name: 'Backend (Python unittest)', file: 'run-backend.mjs' },
    { name: 'Unit (Vitest + Node)',       file: 'run-unit.mjs'    },
  ];

  if (!skipE2e) {
    suites.push({ name: 'E2E (Playwright)', file: 'run-e2e.mjs' });
  }

  const results = [];

  for (const suite of suites) {
    const result = await runSuite(suite.name, suite.file);
    results.push(result);
  }

  if (skipE2e) {
    results.push({ name: 'E2E (Playwright)', code: 0, durationMs: 0, skipped: true });
  }

  const exitCode = printSummary(results);
  process.exit(exitCode);
}

main();
