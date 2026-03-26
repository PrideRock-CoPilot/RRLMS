import type { WalkthroughManifest } from "../../helpGuideTypes";
import { masterCrossRoleDemo } from "./masterCrossRoleDemo";

const stepIds = ["dashboard-start", "submission-workflow", "approval-inbox"];

export const reviewerApprovalCycle: WalkthroughManifest = {
  ...masterCrossRoleDemo,
  id: "reviewer-approval-cycle",
  title: "Reviewer Approval Cycle",
  summary:
    "A reviewer-specific walkthrough that explains assignment ownership, approval decisions, and the relationship between inbox and submission detail.",
  persona: "Manager or compliance reviewer",
  durationMinutes: 7,
  docPath: "docs/help/walkthroughs/reviewer-approval-cycle.md",
  preview: "approval-inbox",
  steps: masterCrossRoleDemo.steps.filter((step) => stepIds.includes(step.id)),
};
