// Breadcrumbs: video-studio > scripts > generate help demo video
// Purpose: Verify that the checked-in standalone help-demo video assets are present for production playback.
// Public contract: Run as a CLI guard that exits non-zero when required video assets are missing.

import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const workspaceRoot = resolve(scriptDirectory, "..");
const videoPath = resolve(workspaceRoot, "..", "public", "help-demo", "video", "master-product-presentation.mp4");
const manifestPath = resolve(workspaceRoot, "..", "public", "help-demo", "video", "manifest.json");

if (!existsSync(videoPath) || !existsSync(manifestPath)) {
  console.error("The checked-in help-demo video assets are missing. Restore public/help-demo/video before running this command.");
  process.exit(1);
}

console.log(`Verified standalone demo video assets at ${videoPath}`);
