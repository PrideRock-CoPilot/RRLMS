#!/usr/bin/env node
/**
 * testing/security/launch.mjs
 *
 * One-command launcher for the RRLMS Security Testing GUI.
 *
 * What it does:
 *   1. Starts the security test HTTP server on an available port
 *   2. Opens the GUI in the system's default browser
 *   3. Keeps running (Ctrl+C to stop)
 *
 * Usage:
 *   node testing/security/launch.mjs           # auto-select port (default 7734)
 *   node testing/security/launch.mjs --port 8080
 */

import { createServer } from './server.mjs';
import { exec } from 'child_process';
import net from 'net';
import process from 'process';

const c = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', cyan: '\x1b[36m', white: '\x1b[37m',
  bgBlue: '\x1b[44m',
};

const width = 70;
const line = '═'.repeat(width);

function banner() {
  console.clear();
  console.log(`\n${c.cyan}${c.bold}${line}${c.reset}`);
  console.log(`${c.cyan}${c.bold}  🔒 RRLMS Security Certification Viewer${c.reset}`);
  console.log(`${c.dim}  policy  ·  edge  ·  workflow  ·  dependency  ·  performance evidence${c.reset}`);
  console.log(`${c.cyan}${c.bold}${line}${c.reset}\n`);
}

function isPortFree(port) {
  return new Promise(resolve => {
    const srv = net.createServer();
    srv.once('error', () => resolve(false));
    srv.once('listening', () => { srv.close(); resolve(true); });
    srv.listen(port, '127.0.0.1');
  });
}

async function findPort(preferred) {
  for (let p = preferred; p < preferred + 20; p++) {
    if (await isPortFree(p)) return p;
  }
  throw new Error(`No free port found near ${preferred}`);
}

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? `start "" "${url}"`
    : process.platform === 'darwin' ? `open "${url}"`
    : `xdg-open "${url}"`;
  exec(cmd, (err) => {
    if (err) console.log(`  ${c.yellow}Could not open browser automatically. Open manually: ${url}${c.reset}`);
  });
}

// ─── Parse flags ─────────────────────────────────────────────────────────────
const portArg = process.argv.indexOf('--port');
const preferredPort = portArg !== -1 ? parseInt(process.argv[portArg + 1]) : 7734;

// ─── Main ─────────────────────────────────────────────────────────────────────
banner();

console.log(`  ${c.dim}Starting server…${c.reset}`);

const port = await findPort(preferredPort);
const url  = `http://localhost:${port}`;

const server = createServer();
server.listen(port, '127.0.0.1', () => {
  console.log(`  ${c.green}${c.bold}✓ Server ready${c.reset}  ${c.dim}on${c.reset}  ${c.cyan}${c.bold}${url}${c.reset}\n`);

  console.log(`  ${c.bold}What to do next:${c.reset}`);
  console.log(`  ${c.dim}1.${c.reset} Ensure the RRLMS app is running  ${c.dim}(npm run api  or  start-local-testing.bat)${c.reset}`);
  console.log(`  ${c.dim}2.${c.reset} The browser should open automatically.`);
  console.log(`  ${c.dim}3.${c.reset} Set the Target URL to your running app (default: http://localhost:3001)`);
  console.log(`  ${c.dim}4.${c.reset} Use the viewer for manual runs or the CLI / certification-pack commands for evidence capture.\n`);

  console.log(`  ${c.dim}Suites included:${c.reset}`);
  const suiteNames = [
    '01 Authentication & Authorization  (policy · local evidence)',
    '02 HTTP Security Headers           (edge · local/hosted)',
    '03 Access Control / RBAC           (policy · local evidence)',
    '04 Input Validation / Injection    (policy · disposable env only)',
    '05 PHI / PII Data Protection       (policy · response shaping)',
    '06 Audit Trail & Logging           (policy · audit evidence)',
    '07 Session & Token Security        (edge · local/hosted)',
    '08 Error Handling / Disclosure     (edge · local/hosted)',
    '09 Transport Security (TLS/HTTPS)  (edge · local/hosted)',
    '10 Dependency Vulnerability Audit  (dependency · repo local)',
  ];
  suiteNames.forEach(s => console.log(`     ${c.cyan}▸${c.reset} ${c.dim}${s}${c.reset}`));
  console.log();
  console.log(`  ${c.dim}Press Ctrl+C to stop the server.${c.reset}\n`);
  console.log(`${c.cyan}${line}${c.reset}\n`);

  // Open browser with a short delay so the server is fully ready
  setTimeout(() => openBrowser(url), 400);
});

server.on('error', err => {
  console.error(`\n  ${c.red}Failed to start server: ${err.message}${c.reset}\n`);
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log(`\n  ${c.dim}Shutting down security test server…${c.reset}`);
  server.close(() => process.exit(0));
});
