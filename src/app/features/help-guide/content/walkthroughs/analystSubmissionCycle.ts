import type { WalkthroughManifest } from "../../helpGuideTypes";
import { masterCrossRoleDemo } from "./masterCrossRoleDemo";

const stepIds = ["dashboard-start", "requests-intake", "catalog-start-submission", "submission-queue-review", "filing-governance"];

export const analystSubmissionCycle: WalkthroughManifest = {
  ...masterCrossRoleDemo,
  id: "analyst-submission-cycle",
  title: "Analyst Submission Cycle",
  summary:
    "A focused cutdown of the master story for analysts who need to understand intake, queue ownership, submission detail, and filing governance.",
  persona: "Analyst onboarding",
  durationMinutes: 10,
  docPath: "docs/help/walkthroughs/analyst-submission-cycle.md",
  preview: "submission-overview",
  steps: masterCrossRoleDemo.steps.filter((step) => stepIds.includes(step.id)),
};
