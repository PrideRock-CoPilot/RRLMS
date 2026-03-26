import type { WalkthroughManifest, WalkthroughStep } from "../../helpGuideTypes";
import { adminControls } from "./adminControls";
import { analystSubmissionCycle } from "./analystSubmissionCycle";
import { executiveSummaryOverview } from "./executiveSummaryOverview";
import { masterCrossRoleDemo } from "./masterCrossRoleDemo";
import { reviewerApprovalCycle } from "./reviewerApprovalCycle";

export const HELP_WALKTHROUGHS: WalkthroughManifest[] = [
  masterCrossRoleDemo,
  executiveSummaryOverview,
  analystSubmissionCycle,
  reviewerApprovalCycle,
  adminControls,
];

export function getDefaultWalkthrough() {
  return HELP_WALKTHROUGHS[0] ?? null;
}

export function getWalkthroughById(walkthroughId: string | null | undefined) {
  if (!walkthroughId) {
    return null;
  }
  return HELP_WALKTHROUGHS.find((walkthrough) => walkthrough.id === walkthroughId) ?? null;
}

export function getWalkthroughStep(
  walkthroughId: string | null | undefined,
  stepId: string | null | undefined,
): { walkthrough: WalkthroughManifest; step: WalkthroughStep; stepIndex: number } | null {
  const walkthrough = getWalkthroughById(walkthroughId);
  if (!walkthrough) {
    return null;
  }
  const stepIndex = walkthrough.steps.findIndex((step) => step.id === stepId);
  const resolvedIndex = stepIndex >= 0 ? stepIndex : 0;
  const step = walkthrough.steps[resolvedIndex];
  if (!step) {
    return null;
  }
  return { walkthrough, step, stepIndex: resolvedIndex };
}
