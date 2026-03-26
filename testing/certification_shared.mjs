/**
 * Breadcrumbs: testing > certification shared
 * Purpose: Reuse pack-directory, command-step, background-stack, and manifest helpers across local and hosted certification commands.
 * Public contract: Exports small orchestration helpers for non-blocking certification packs.
 */

import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";

export function createRunId(label) {
  const safeLabel = String(label ?? "certification")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const safeTimestamp = new Date().toISOString().replace(/[:.]/g, "-");
  return `${safeTimestamp}-${safeLabel}`;
}

export async function createCertificationPackDir(kind) {
  const packDir = join(
    process.cwd(),
    "output",
    "security-certification",
    kind,
    createRunId(kind),
  );
  await fs.mkdir(packDir, { recursive: true });
  return packDir;
}

export async function writeJson(filePath, payload) {
  await fs.mkdir(dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

export async function runCommandStep({
  name,
  command,
  args,
  cwd = process.cwd(),
  env = process.env,
  logPath,
}) {
  await fs.mkdir(dirname(logPath), { recursive: true });
  const logHandle = await fs.open(logPath, "w");
  const startedAt = new Date().toISOString();
  const start = Date.now();
  const pendingWrites = [];

  await logHandle.appendFile(`$ ${command} ${args.join(" ")}\n\n`);

  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd,
      env,
      stdio: ["ignore", "pipe", "pipe"],
      shell: process.platform === "win32",
    });

    child.stdout.on("data", async (chunk) => {
      process.stdout.write(chunk);
      pendingWrites.push(logHandle.appendFile(chunk));
    });
    child.stderr.on("data", async (chunk) => {
      process.stderr.write(chunk);
      pendingWrites.push(logHandle.appendFile(chunk));
    });

    child.on("close", async (code, signal) => {
      await Promise.allSettled(pendingWrites);
      await logHandle.appendFile(
        `\n[exit] code=${code ?? ""} signal=${signal ?? ""} duration_ms=${Date.now() - start}\n`,
      );
      await logHandle.close();
      resolve({
        name,
        command,
        args,
        cwd,
        started_at: startedAt,
        duration_ms: Date.now() - start,
        status: code === 0 ? "passed" : "failed",
        exit_code: code ?? 1,
        signal: signal ?? null,
        log_path: logPath,
      });
    });

    child.on("error", async (error) => {
      await Promise.allSettled(pendingWrites);
      await logHandle.appendFile(`\n[spawn-error] ${error.message}\n`);
      await logHandle.close();
      resolve({
        name,
        command,
        args,
        cwd,
        started_at: startedAt,
        duration_ms: Date.now() - start,
        status: "failed",
        exit_code: 1,
        signal: null,
        log_path: logPath,
        error: error.message,
      });
    });
  });
}

export async function startLocalCertificationStack({
  packDir,
  baseUrl = "http://127.0.0.1:3101",
  readyTimeoutMs = 120_000,
}) {
  const logPath = join(packDir, "logs", "local-stack.log");
  await fs.mkdir(join(packDir, "logs"), { recursive: true });
  const logHandle = await fs.open(logPath, "w");
  const pendingWrites = [];

  const child = spawn(process.execPath, ["scripts/e2e/start-stack.mjs"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      RRLMS_E2E_BASE_URL: baseUrl,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  child.stdout.on("data", async (chunk) => {
    process.stdout.write(chunk);
    pendingWrites.push(logHandle.appendFile(chunk));
  });
  child.stderr.on("data", async (chunk) => {
    process.stderr.write(chunk);
    pendingWrites.push(logHandle.appendFile(chunk));
  });

  try {
    await waitForHealthy(`${baseUrl}/api/health`, readyTimeoutMs);
  } catch (error) {
    child.kill("SIGTERM");
    await Promise.allSettled(pendingWrites);
    await logHandle.close();
    throw error;
  }

  return {
    base_url: baseUrl,
    log_path: logPath,
    async stop() {
      child.kill("SIGTERM");
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          child.kill("SIGKILL");
          resolve();
        }, 5_000);
        child.on("close", () => {
          clearTimeout(timer);
          resolve();
        });
      });
      await Promise.allSettled(pendingWrites);
      await logHandle.close();
    },
  };
}

export async function waitForHealthy(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
      lastError = new Error(`Health probe returned HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }

  throw new Error(`Timed out waiting for ${url}: ${lastError?.message ?? "unknown error"}`);
}
