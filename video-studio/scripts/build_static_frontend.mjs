// Breadcrumbs: video-studio > scripts > build static frontend
// Purpose: Copy the standalone video-studio frontend shell into the host app's public assets.
// Public contract: Run as a build helper that publishes `frontend/index.html` into `public/video-studio/frontend/`.

import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const workspaceRoot = resolve(scriptDirectory, "..");
const sourcePath = resolve(workspaceRoot, "frontend", "index.html");
const outputPath = resolve(workspaceRoot, "..", "public", "video-studio", "frontend", "index.html");

mkdirSync(dirname(outputPath), { recursive: true });
copyFileSync(sourcePath, outputPath);

console.log(`Copied standalone video studio page to ${outputPath}`);
