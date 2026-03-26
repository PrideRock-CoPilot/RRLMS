import assert from "node:assert/strict";
import test from "node:test";

import { loadTsModule } from "./loadTsModule.mjs";

const trainingMode = await loadTsModule("src/app/features/help-guide/training/trainingMode.ts");

test("resolveTrainingSession matches the current route and builds next-step links", () => {
  const session = trainingMode.resolveTrainingSession({
    pathname: "/",
    search: "?training=master-cross-role-demo&step=dashboard-start",
  });

  assert.ok(session);
  assert.equal(session.walkthroughId, "master-cross-role-demo");
  assert.equal(session.stepId, "dashboard-start");
  assert.equal(session.routeMatches, true);
  assert.equal(session.stepIndex, 0);
  assert.equal(session.previousHref, null);
  assert.equal(
    session.nextHref,
    "/requests?tab=adhoc&training=master-cross-role-demo&step=requests-intake",
  );
});

test("resolveTrainingSession preserves training state when the current route does not match the step route", () => {
  const session = trainingMode.resolveTrainingSession({
    pathname: "/help",
    search: "?training=master-cross-role-demo&step=submission-workflow",
  });

  assert.ok(session);
  assert.equal(session.routeMatches, false);
  assert.equal(
    session.stepHref,
    "/submission/SUB-2026-001?tab=workflow&training=master-cross-role-demo&step=submission-workflow",
  );
  assert.equal(
    session.previousHref,
    "/submission-queue?training=master-cross-role-demo&step=submission-queue-review",
  );
  assert.equal(
    session.nextHref,
    "/submission/SUB-2026-001?tab=filing&training=master-cross-role-demo&step=filing-governance",
  );
});
