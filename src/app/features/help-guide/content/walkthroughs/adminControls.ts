import type { WalkthroughManifest } from "../../helpGuideTypes";
import { masterCrossRoleDemo } from "./masterCrossRoleDemo";

const stepIds = ["admin-access", "reports-and-analytics"];

export const adminControls: WalkthroughManifest = {
  ...masterCrossRoleDemo,
  id: "admin-controls",
  title: "Admin Controls And Operations",
  summary:
    "A short admin cutdown focused on access review, controlled operations, and the leadership-facing outputs used to confirm traceability.",
  persona: "Administrator or instructor",
  durationMinutes: 6,
  docPath: "docs/help/walkthroughs/admin-controls.md",
  preview: "admin",
  steps: masterCrossRoleDemo.steps.filter((step) => stepIds.includes(step.id)),
};
