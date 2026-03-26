/**
 * Breadcrumbs: scripts > e2e > start stack
 * Purpose: Implement the start stack module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

// Section: runtime bootstrap

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, "..", "..");
const frontendDistDir = join(repoRoot, "dist");
const extraPythonPath = process.env.RRLMS_E2E_EXTRA_PYTHONPATH ?? null;
const tempDir = mkdtempSync(join(tmpdir(), "rrlms-e2e-"));
const sqlitePath = join(tempDir, "rrlms-e2e.sqlite3");
const serverBaseUrl = process.env.RRLMS_E2E_BASE_URL ?? "http://127.0.0.1:3101";
const serverUrl = new URL(serverBaseUrl);
const serverPort = serverUrl.port || (serverUrl.protocol === "https:" ? "443" : "80");
let cleanedUp = false;
const pythonLaunch = resolvePythonLaunch();

const roleScopes = [
  createRoleScope("admin-1@rrlms.local", "ADMIN"),
  createRoleScope("sarah.johnson@rrlms.local", "MANAGER"),
  createRoleScope("mike.chen@rrlms.local", "ANALYST"),
  createRoleScope("john.smith@rrlms.local", "ANALYST"),
  createRoleScope("emily.davis@rrlms.local", "COMPLIANCE"),
];

const runtimeEnv = {
  ...process.env,
  PYTHONPATH: extendPythonPath(process.env.PYTHONPATH, extraPythonPath),
  RRLMS_API_PORT: serverPort,
  RRLMS_APP_BASE_URL: serverBaseUrl,
  RRLMS_CORS_ORIGIN: serverBaseUrl,
  RRLMS_DATA_BACKEND: "sqlite",
  RRLMS_ENABLE_DEV_SEED: "true",
  RRLMS_FRONTEND_DIST_DIR: frontendDistDir,
  RRLMS_LOCAL_DEV_AUTH_MODE: "disabled",
  RRLMS_NOTIFICATION_SINK: "log",
  RRLMS_ROLE_SCOPES: JSON.stringify(roleScopes),
  RRLMS_SERVE_FRONTEND: "true",
  RRLMS_SYSTEM_ACTOR_EMAIL: "system@rrlms.local",
  RRLMS_SYSTEM_ACTOR_NAME: "RRLMS System",
  RRLMS_SYSTEM_ACTOR_ROLE: "ADMIN",
  RRLMS_SQLITE_PATH: sqlitePath,
  RRLMS_USE_DATABRICKS_USER_AUTH: "true",
};

const bootstrap = spawnSync(pythonLaunch.command, [...pythonLaunch.args, "scripts/bootstrap_runtime.py"], {
  cwd: repoRoot,
  env: runtimeEnv,
  stdio: "inherit",
});

if (bootstrap.status !== 0) {
  cleanup();
  process.exit(bootstrap.status ?? 1);
}

const child = spawn(pythonLaunch.command, [...pythonLaunch.args, "-m", "backend.app.main"], {
  cwd: repoRoot,
  env: runtimeEnv,
  stdio: "inherit",
});

child.on("error", (error) => {
  console.error("Unable to start the RRLMS E2E backend.", error);
  cleanup();
  process.exit(1);
});

child.on("exit", (code, signal) => {
  cleanup();
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Section: support helpers

function createRoleScope(principal, role) {
  return {
    principal,
    role,
    lob: "*",
    state: "*",
    submission_state: "*",
  };
}

function resolvePythonLaunch() {
  const localCandidates = [
    join(repoRoot, ".venv", "Scripts", "python.exe"),
    join(repoRoot, ".venv", "bin", "python"),
  ];

  for (const candidate of localCandidates) {
    if (existsSync(candidate) && isUsablePythonLaunch({ command: candidate, args: [] })) {
      return { command: candidate, args: [] };
    }
  }

  if (process.platform === "win32") {
    const launcherResult = spawnSync(
      "py",
      ["-3", "-c", "import sys; print(sys.executable)"],
      {
        cwd: repoRoot,
        env: process.env,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      },
    );
    const launcherPath = String(launcherResult.stdout ?? "")
      .split(/\r?\n/)
      .map((value) => value.trim())
      .find(Boolean);
    if (
      launcherResult.status === 0
      && launcherPath
      && existsSync(launcherPath)
      && isUsablePythonLaunch({ command: launcherPath, args: [] })
    ) {
      return { command: launcherPath, args: [] };
    }

    const whereResult = spawnSync("where.exe", ["python"], {
      cwd: repoRoot,
      env: process.env,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    if (whereResult.status === 0) {
      const whereCandidates = String(whereResult.stdout ?? "")
        .split(/\r?\n/)
        .map((value) => value.trim())
        .filter((value) => value && existsSync(value));
      if (whereCandidates.length > 0) {
        const resolvedCandidate = whereCandidates.find((candidate) =>
          isUsablePythonLaunch({ command: candidate, args: [] }),
        );
        if (resolvedCandidate) {
          return { command: resolvedCandidate, args: [] };
        }
      }
    }

    return { command: "python", args: [] };
  }

  return { command: "python3", args: [] };
}

function isUsablePythonLaunch(launch) {
  const result = spawnSync(
    launch.command,
    [
      ...launch.args,
      "-c",
      "import databricks.sdk, fastapi, uvicorn; print('ok')",
    ],
    {
      cwd: repoRoot,
      env: process.env,
      stdio: "ignore",
    },
  );
  return result.status === 0;
}

function extendPythonPath(existingPythonPath, extraPath) {
  if (!extraPath) {
    return existingPythonPath;
  }
  const delimiter = process.platform === "win32" ? ";" : ":";
  const currentParts = String(existingPythonPath ?? "")
    .split(delimiter)
    .map((value) => value.trim())
    .filter(Boolean);
  if (currentParts.includes(extraPath)) {
    return currentParts.join(delimiter);
  }
  return [extraPath, ...currentParts].join(delimiter);
}

function shutdown(signal) {
  if (child.exitCode !== null || child.killed) {
    cleanup();
    process.exit(0);
    return;
  }

  child.kill(signal);
  setTimeout(() => {
    if (child.exitCode === null && !child.killed) {
      child.kill("SIGKILL");
    }
  }, 5_000).unref();
}

function cleanup() {
  if (cleanedUp) {
    return;
  }

  cleanedUp = true;
  rmSync(tempDir, { recursive: true, force: true });
}
