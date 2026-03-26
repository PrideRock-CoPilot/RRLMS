import type { WalkthroughStep } from "./helpGuideTypes";

export function buildTrainingStepHref(walkthroughId: string, step: WalkthroughStep) {
  const url = new URL(step.route, "https://rrlms.local");
  url.searchParams.set("training", walkthroughId);
  url.searchParams.set("step", step.id);
  return `${url.pathname}${url.search}`;
}
