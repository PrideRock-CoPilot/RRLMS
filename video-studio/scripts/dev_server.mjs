// Breadcrumbs: video-studio > scripts > dev server
// Purpose: Serve the standalone video-studio assets locally for operator preview and capture workflows.
// Public contract: Build the static frontend, then host the checked-in public assets on a local HTTP port.

import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const workspaceRoot = resolve(scriptDirectory, "..");
const buildScriptPath = resolve(workspaceRoot, "scripts", "build_static_frontend.mjs");
const publicRoot = resolve(workspaceRoot, "..", "public", "video-studio");
const port = Number.parseInt(process.env.VIDEO_STUDIO_PORT ?? "4181", 10);

spawnSync(process.execPath, [buildScriptPath], { cwd: workspaceRoot, stdio: "inherit" });

const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
]);

createServer((request, response) => {
  const requestPath = request.url === "/" ? "/frontend/index.html" : request.url ?? "/frontend/index.html";
  const safePath = normalize(requestPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(publicRoot, safePath);

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  response.writeHead(200, { "content-type": contentTypes.get(extname(filePath)) ?? "application/octet-stream" });
  createReadStream(filePath).pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`Standalone video studio available at http://127.0.0.1:${port}/frontend/index.html`);
});
