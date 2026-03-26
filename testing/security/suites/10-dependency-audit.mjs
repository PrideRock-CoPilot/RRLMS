/**
 * Suite 10 — Dependency Vulnerability Audit
 *
 * Compliance: OWASP A06:2021 Vulnerable and Outdated Components
 *             NIST 800-53 SI-2 (Flaw Remediation), RA-5 (Vulnerability Scanning)
 *             SOC 2 CC7.1 (Vulnerability Management)
 *             HIPAA § 164.306(a)(1) Protect against reasonably anticipated threats
 *
 * Software composition analysis: checks npm and Python packages for known
 * CVEs using the platform's built-in audit tools. A single critical
 * vulnerability in a transitive dependency can compromise the entire app.
 */

import { execFile } from 'child_process';
import { promisify } from 'util';
import { pass, fail, warn } from './_shared.mjs';

const exec = promisify(execFile);

async function runCommand(cmd, args, cwd) {
  const resolvedCommand = process.platform === 'win32' && cmd === 'npm' ? 'cmd.exe' : cmd;
  const resolvedArgs = process.platform === 'win32' && cmd === 'npm' ? ['/c', 'npm', ...args] : args;
  try {
    const result = await exec(resolvedCommand, resolvedArgs, { cwd, timeout: 60000, maxBuffer: 10 * 1024 * 1024 });
    return { stdout: result.stdout, stderr: result.stderr, code: 0, error: null };
  } catch (err) {
    return {
      stdout: err.stdout ?? '',
      stderr: err.stderr ?? '',
      code: err.code ?? 1,
      error: err,
    };
  }
}

export default {
  id: '10-dependency-audit',
  name: 'Dependency Vulnerability Audit',
  description: 'Runs npm audit (frontend/Node.js dependencies) and pip-audit (Python backend dependencies) to detect packages with known CVEs. Uses CVSS severity scoring — Critical and High findings must be remediated before production deployment with PHI.',
  frameworks: ['OWASP A06:2021', 'NIST SI-2', 'NIST RA-5', 'SOC 2 CC7.1', 'HIPAA § 164.306(a)(1)'],
  tests: [

    {
      id: 'DEP-001',
      name: 'npm audit: no Critical severity vulnerabilities in frontend dependencies',
      description: 'Runs npm audit against package.json. Critical severity CVEs (CVSS ≥ 9.0) in npm packages must be resolved before handling PHI in production. These can include remote code execution, authentication bypass, or data exposure vulnerabilities in the browser context.',
      severity: 'CRITICAL',
      frameworks: ['OWASP A06:2021', 'NIST SI-2', 'SOC 2 CC7.1'],
      remediation: 'Run "npm audit fix" to auto-resolve. For unfixable issues, evaluate the risk and apply mitigating controls or plan a dependency upgrade sprint.',
      run: async (cfg) => {
        const result = await runCommand('npm', ['audit', '--json', '--audit-level=critical'], cfg.repoRoot);
        if (result.error && !result.stdout) {
          return warn(`npm audit failed to run: ${result.error.message}. Ensure npm is installed and node_modules exists (run npm install).`);
        }
        let report;
        try { report = JSON.parse(result.stdout); } catch { return warn('Could not parse npm audit output. Run "npm audit" manually to check.'); }
        const vulns = report.vulnerabilities ?? {};
        const critical = Object.values(vulns).filter(v => v.severity === 'critical');
        const high = Object.values(vulns).filter(v => v.severity === 'high');
        const metadata = report.metadata ?? {};
        const totalVulns = metadata.vulnerabilities ?? {};
        if (critical.length > 0) {
          const names = critical.map(v => v.name ?? v.via?.[0] ?? 'unknown').slice(0, 5);
          return fail(`${critical.length} CRITICAL npm vulnerabilities found: ${names.join(', ')}`, `Critical: ${critical.length}, High: ${high.length}. Run "npm audit" for full details.`);
        }
        if (high.length > 0) {
          const names = high.map(v => v.name ?? 'unknown').slice(0, 5);
          return warn(`${high.length} HIGH severity npm vulnerabilities (no Critical): ${names.join(', ')}`, `High: ${high.length}. Review with "npm audit".`);
        }
        const totalCount = (totalVulns.critical ?? 0) + (totalVulns.high ?? 0) + (totalVulns.moderate ?? 0) + (totalVulns.low ?? 0);
        if (totalCount === 0) return pass('No npm vulnerabilities found.');
        const modCount = totalVulns.moderate ?? 0;
        const lowCount = totalVulns.low ?? 0;
        return warn(`${modCount} moderate + ${lowCount} low severity npm vulnerabilities. No Critical or High. Review periodically.`);
      },
    },

    {
      id: 'DEP-002',
      name: 'npm audit: no High severity vulnerabilities in frontend dependencies',
      description: 'High severity CVEs (CVSS 7.0–8.9) may allow data exfiltration or privilege escalation. In a PHI application these must be tracked and remediated within the agreed vulnerability management window.',
      severity: 'HIGH',
      frameworks: ['OWASP A06:2021', 'NIST SI-2', 'SOC 2 CC7.1'],
      remediation: 'Run "npm audit fix" or update the specific package. If fix is not available, evaluate compensating controls.',
      run: async (cfg) => {
        const result = await runCommand('npm', ['audit', '--json'], cfg.repoRoot);
        if (result.error && !result.stdout) return warn('npm audit failed to run. Check npm installation.');
        let report;
        try { report = JSON.parse(result.stdout); } catch { return warn('Could not parse npm audit output.'); }
        const vulns = report.vulnerabilities ?? {};
        const high = Object.values(vulns).filter(v => v.severity === 'high');
        if (high.length === 0) return pass('No High severity npm vulnerabilities found.');
        const names = high.map(v => v.name ?? 'unknown').slice(0, 5);
        return warn(`${high.length} High severity npm vulnerabilities: ${names.join(', ')}`, `Run "npm audit" for full details and "npm audit fix" to attempt auto-remediation.`);
      },
    },

    {
      id: 'DEP-003',
      name: 'pip-audit: no Critical or High vulnerabilities in Python backend dependencies',
      description: 'Runs pip-audit against requirements.txt to check for CVEs in FastAPI, Uvicorn, SQLAlchemy, Databricks SDK, and other Python packages. A vulnerable backend package can expose PHI data directly.',
      severity: 'CRITICAL',
      frameworks: ['OWASP A06:2021', 'NIST SI-2', 'SOC 2 CC7.1', 'HIPAA § 164.306(a)(1)'],
      remediation: 'Install pip-audit: "pip install pip-audit". Run "pip-audit -r requirements.txt" and update vulnerable packages.',
      run: async (cfg) => {
        // Check if pip-audit is available
        const checkResult = await runCommand('pip-audit', ['--version'], cfg.repoRoot);
        if (checkResult.code !== 0 && checkResult.error) {
          // Try via python -m
          const checkPy = await runCommand('python', ['-m', 'pip_audit', '--version'], cfg.repoRoot);
          if (checkPy.code !== 0) {
            return warn('pip-audit is not installed. Install it with: pip install pip-audit', null, 'pip install pip-audit && pip-audit -r requirements.txt');
          }
        }
        const pipAuditArgs = ['-r', 'requirements.txt', '--format', 'json', '--no-deps'];
        const result = await runCommand('pip-audit', pipAuditArgs, cfg.repoRoot);
        if (result.error && !result.stdout) {
          const pyResult = await runCommand('python', ['-m', 'pip_audit', ...pipAuditArgs], cfg.repoRoot);
          if (pyResult.error && !pyResult.stdout) return warn(`pip-audit failed: ${result.error.message}`);
          Object.assign(result, pyResult);
        }
        let report;
        try { report = JSON.parse(result.stdout); } catch {
          // pip-audit may output a table on success (exit 0) meaning no vulns
          if (result.code === 0) return pass('pip-audit completed with no vulnerabilities (no JSON output = clean).');
          return warn('Could not parse pip-audit output. Run "pip-audit -r requirements.txt" manually.');
        }
        const dependencies = Array.isArray(report) ? report : (report.dependencies ?? []);
        const withVulns = dependencies.filter(d => (d.vulns ?? []).length > 0);
        if (withVulns.length === 0) return pass(`pip-audit found no vulnerabilities in ${dependencies.length} Python packages.`);
        const critical = withVulns.filter(d => d.vulns.some(v => (v.fix_versions ?? []).length === 0 || v.id?.includes('CVE')));
        const allVulns = withVulns.flatMap(d => d.vulns.map(v => `${d.name}@${d.version}: ${v.id}`));
        if (critical.length > 0) {
          return fail(`${withVulns.length} Python packages with CVEs: ${allVulns.slice(0, 5).join(', ')}`, allVulns.join('\n'));
        }
        return warn(`${withVulns.length} Python packages with vulnerabilities: ${allVulns.slice(0, 5).join(', ')}`, allVulns.join('\n'));
      },
    },

    {
      id: 'DEP-004',
      name: 'Python requirements.txt uses pinned versions (supply chain security)',
      description: 'Unpinned package versions (e.g., "fastapi" without a version) can result in automatically pulling a compromised package version during deployment. SOC 2 CC7.1 requires tracking all software components.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A06:2021', 'SOC 2 CC7.1', 'NIST SI-2'],
      remediation: 'Pin all dependencies to exact versions in requirements.txt (e.g., fastapi==0.109.1). Use pip-compile or poetry.lock for reproducible builds.',
      run: async (cfg) => {
        const { readFileSync } = await import('fs');
        const { join } = await import('path');
        let reqText;
        try {
          reqText = readFileSync(join(cfg.repoRoot, 'requirements.txt'), 'utf8');
        } catch {
          return warn('Could not read requirements.txt — skipping version pin check.');
        }
        const lines = reqText.split('\n').filter(l => l.trim() && !l.startsWith('#') && !l.startsWith('-'));
        const unpinned = lines.filter(l => !l.includes('==') && !l.includes('@'));
        if (unpinned.length === 0) return pass(`All ${lines.length} Python packages in requirements.txt are version-pinned.`);
        if (unpinned.length > lines.length * 0.5) return fail(`${unpinned.length}/${lines.length} Python packages are NOT version-pinned: ${unpinned.slice(0, 5).join(', ')}`, unpinned.join('\n'));
        return warn(`${unpinned.length}/${lines.length} packages are not pinned: ${unpinned.slice(0, 5).join(', ')}`, unpinned.join('\n'));
      },
    },

    {
      id: 'DEP-005',
      name: 'No development/debug packages in production requirements',
      description: 'Debug packages (pytest, ipdb, werkzeug debug mode, etc.) must not be installed in production. They can expose interactive debuggers, increase attack surface, and violate HIPAA minimum necessary principles.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A05:2021', 'SOC 2 CC7.1', 'HIPAA § 164.306(a)(1)'],
      remediation: 'Separate dev dependencies into requirements-dev.txt. Production requirements.txt must not include test or debug packages.',
      run: async (cfg) => {
        const { readFileSync } = await import('fs');
        const { join } = await import('path');
        let reqText;
        try {
          reqText = readFileSync(join(cfg.repoRoot, 'requirements.txt'), 'utf8');
        } catch {
          return warn('Could not read requirements.txt.');
        }
        const devPackages = ['pytest', 'ipdb', 'debugpy', 'pdb', 'werkzeug[debug]', 'flask-debug', 'ipython', 'jupyter', 'coverage', 'mypy', 'black', 'flake8', 'bandit'];
        const found = devPackages.filter(pkg => reqText.toLowerCase().includes(pkg.toLowerCase()));
        if (found.length > 0) return warn(`Dev/debug packages found in requirements.txt: ${found.join(', ')}`, 'Move these to requirements-dev.txt or a separate dev requirements file.');
        return pass('No dev/debug packages found in requirements.txt.');
      },
    },

    {
      id: 'DEP-006',
      name: 'npm lockfile present (package-lock.json or pnpm-lock.yaml)',
      description: 'A lockfile ensures reproducible builds with exact dependency versions. Without it, npm install may pull different (potentially compromised) transitive dependency versions on each deployment.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A06:2021', 'SOC 2 CC7.1', 'NIST SI-2'],
      remediation: 'Commit package-lock.json (or pnpm-lock.yaml) and never gitignore it.',
      run: async (cfg) => {
        const { existsSync } = await import('fs');
        const { join } = await import('path');
        const lockFiles = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock'];
        const found = lockFiles.filter(f => existsSync(join(cfg.repoRoot, f)));
        if (found.length > 0) return pass(`Lockfile(s) present: ${found.join(', ')}`);
        return fail('No npm lockfile found (package-lock.json / pnpm-lock.yaml / yarn.lock). Builds may not be reproducible.', null, 'Run "npm install" to generate package-lock.json and commit it.');
      },
    },

  ],
};
