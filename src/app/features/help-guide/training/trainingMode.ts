import type { Location } from "react-router";

import { buildTrainingStepHref } from "../helpGuidePaths";
import { getWalkthroughStep } from "../helpGuideRegistry";

function normalizePathname(pathname: string) {
  if (!pathname) {
    return "/";
  }
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export type TrainingSessionState = {
  walkthroughId: string;
  stepId: string;
  stepHref: string;
  stepIndex: number;
  totalSteps: number;
  previousHref: string | null;
  nextHref: string | null;
  walkthroughTitle: string;
  stepTitle: string;
  routeMatches: boolean;
};

export function resolveTrainingSession(location: Location): TrainingSessionState | null {
  const searchParams = new URLSearchParams(location.search);
  const trainingId = searchParams.get("training");
  const stepId = searchParams.get("step");
  const resolved = getWalkthroughStep(trainingId, stepId);
  if (!resolved) {
    return null;
  }

  const { walkthrough, step, stepIndex } = resolved;
  const stepHref = buildTrainingStepHref(walkthrough.id, step);
  const previousStep = stepIndex > 0 ? walkthrough.steps[stepIndex - 1] : null;
  const nextStep = stepIndex < walkthrough.steps.length - 1 ? walkthrough.steps[stepIndex + 1] : null;
  const stepUrl = new URL(step.route, "https://rrlms.local");

  return {
    walkthroughId: walkthrough.id,
    stepId: step.id,
    stepHref,
    stepIndex,
    totalSteps: walkthrough.steps.length,
    previousHref: previousStep ? buildTrainingStepHref(walkthrough.id, previousStep) : null,
    nextHref: nextStep ? buildTrainingStepHref(walkthrough.id, nextStep) : null,
    walkthroughTitle: walkthrough.title,
    stepTitle: step.title,
    routeMatches: normalizePathname(location.pathname) === normalizePathname(stepUrl.pathname),
  };
}
