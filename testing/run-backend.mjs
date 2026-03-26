#!/usr/bin/env node
/**
 * testing/run-backend.mjs
 *
 * Runs the Python unittest backend suite with clear formatted output.
 *
 * Usage:
 *   node testing/run-backend.mjs
 *   npm run test:backend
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
const cyan   = (s) => `${c.cyan}${s}${c.reset}`;

// ─── Header ──────────────────────────────────────────────────────────────────
const width = 70;
const title = 'RRLMS — Backend Unit Tests (Python unittest)';
const pad   = Math.max(0, Math.floor((width - title.length - 2) / 2));
console.log(`\n${cyan('─'.repeat(width))}`);
console.log(cyan('│') + ' '.repeat(pad) + bold(title) + ' '.repeat(width - pad - title.length - 1) + cyan('│'));
console.log(`${cyan('─'.repeat(width))}\n`);

console.log(`  ${dim('Directory:')} backend/tests/`);
console.log(`  ${dim('Framework:')} Python unittest (-v verbose)`);
console.log(`  ${dim('Coverage:')}  37 test files, ~300+ test cases`);
console.log(`  ${dim('Mocks:')}     All DB and external calls are mocked`);
console.log();

const SUITES = [
  { group: 'Auth & Identity',         files: ['test_auth_identity', 'test_authorization_access', 'test_authorization_performance', 'test_access_control_service', 'test_review_links_authz'] },
  { group: 'Approval Runtime',        files: ['test_approval_runtime_commands', 'test_approval_runtime_mutations', 'test_approval_runtime_resolution', 'test_approval_runtime_backfill_helpers'] },
  { group: 'Submission Services',     files: ['test_submission_service_start', 'test_submission_service_reads', 'test_submission_service_packages', 'test_submission_service_governance', 'test_submission_service_sla', 'test_submission_mutations', 'test_submission_enrichment', 'test_submission_timeline_business_hours'] },
  { group: 'Admin & Config',          files: ['test_admin_service', 'test_analytics_service', 'test_analytics_helpers', 'test_config_cache', 'test_batched_audit_writer'] },
  { group: 'Requests',                files: ['test_request_service'] },
  { group: 'Infrastructure',          files: ['test_runtime_bootstrap', 'test_repository_table_presence', 'test_database_client_runtime', 'test_databricks_sql_gateway', 'test_databricks_runtime_config', 'test_runtime_metrics_api', 'test_frontend_static_serving'] },
  { group: 'Seed & Demo Data',        files: ['test_dev_seed_ui_volume_payloads', 'test_showcase_demo_seed', 'test_access_review_demo_seed', 'test_help_demo_audio_scripts'] },
  { group: 'Codebase Architecture',   files: ['test_security_remediation', 'test_repo_file_audit_support', 'test_repo_file_audit_architecture'] },
];

console.log(bold('  Test groups included:'));
for (const s of SUITES) {
  console.log(`    ${cyan('▸')} ${s.group} ${dim(`(${s.files.length} files)`)}`);
}
console.log();
console.log(dim('─'.repeat(width)));
console.log();

// ─── Run ─────────────────────────────────────────────────────────────────────
const start = Date.now();

const child = spawn(
  'python',
  ['-m', 'unittest', 'discover', 'backend/tests', '-v'],
  { cwd: ROOT, stdio: 'inherit', shell: true }
);

child.on('close', (code) => {
  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log();
  console.log(dim('─'.repeat(width)));

  if (code === 0) {
    console.log(`\n  ${bold(green('✓  Backend tests passed'))} ${dim(`in ${elapsed}s`)}\n`);
  } else {
    console.log(`\n  ${bold(red('✗  Backend tests failed'))} ${dim(`in ${elapsed}s`)}`);
    console.log(`  ${dim('Tip: scroll up to find the first FAIL/ERROR line and its traceback.')}\n`);
  }

  process.exit(code ?? 1);
});

child.on('error', (err) => {
  console.error(red(`\n  Error starting Python: ${err.message}`));
  console.error(dim('  Make sure Python is on your PATH and the venv is activated.'));
  process.exit(1);
});
