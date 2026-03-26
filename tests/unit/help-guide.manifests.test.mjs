import assert from "node:assert/strict";
import test from "node:test";

import { loadTsModule } from "./loadTsModule.mjs";

const registry = await loadTsModule("src/app/features/help-guide/helpGuideRegistry.ts");

test("help guide registry exposes the expected document, walkthrough, and demo content", () => {
  assert.ok(Array.isArray(registry.HELP_DOCUMENTS));
  assert.ok(Array.isArray(registry.HELP_WALKTHROUGHS));
  assert.ok(Array.isArray(registry.HELP_DEMO_SCENES));

  const manual = registry.getDefaultHelpDocument("manual");
  assert.equal(manual?.id, "first-day-quick-start");
  assert.equal(manual?.docPath, "docs/help/manuals/first-day-quick-start.md");

  const support = registry.getDefaultHelpDocument("support");
  assert.equal(support?.id, "admin-operations");

  const walkthrough = registry.getDefaultWalkthrough();
  assert.equal(walkthrough?.id, "master-cross-role-demo");
  assert.equal(walkthrough?.steps.length, 9);
  assert.ok(
    registry.HELP_WALKTHROUGHS.some(
      (entry) => entry.id === "executive-summary-overview" && entry.durationMinutes === 5,
    ),
  );

  assert.equal(registry.HELP_DEMO_SCENES.length, 9);
  assert.ok(registry.HELP_DEMO_SCENES.every((scene) => Array.isArray(scene.beats) && scene.beats.length >= 3));
  assert.ok(
    registry.HELP_DEMO_SCENES.every((scene) =>
      String(scene.transcriptPath).startsWith("docs/help/demo/master-demo-script.md#"),
    ),
  );
});
