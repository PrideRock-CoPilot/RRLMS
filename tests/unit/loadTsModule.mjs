import { build } from "esbuild";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, "..", "..");

export async function loadTsModule(relativeEntry) {
  const entryPoint = resolve(repoRoot, relativeEntry);
  const buildResult = await build({
    entryPoints: [entryPoint],
    bundle: true,
    format: "esm",
    platform: "node",
    write: false,
    sourcemap: "inline",
    target: "node22",
  });

  const output = buildResult.outputFiles?.[0];
  if (!output) {
    throw new Error(`esbuild did not return bundled output for ${relativeEntry}`);
  }

  const tempDir = mkdtempSync(join(tmpdir(), "rrlms-unit-"));
  const tempModulePath = join(tempDir, "bundle.mjs");
  writeFileSync(tempModulePath, output.text, "utf8");
  return import(pathToFileURL(tempModulePath).href);
}
