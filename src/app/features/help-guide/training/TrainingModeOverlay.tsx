import { useEffect, useMemo, useState } from "react";
import { BookOpenCheck, ChevronLeft, ChevronRight, ExternalLink, Route, X } from "lucide-react";
import { Link, useLocation } from "react-router";

import { getWalkthroughStep } from "../helpGuideRegistry";
import { resolveTrainingSession } from "./trainingMode";

const HIGHLIGHT_ATTRIBUTE = "data-help-training-highlight";

export function TrainingModeOverlay({
  isShiftedForGenie,
}: {
  isShiftedForGenie: boolean;
}) {
  const location = useLocation();
  const session = useMemo(() => resolveTrainingSession(location), [location]);
  const [targetMatches, setTargetMatches] = useState<Record<string, boolean>>({});

  const resolvedStep = useMemo(
    () => getWalkthroughStep(session?.walkthroughId, session?.stepId),
    [session?.stepId, session?.walkthroughId],
  );

  useEffect(() => {
    if (!resolvedStep?.step.targets?.length) {
      setTargetMatches({});
      return;
    }

    const matchedElements: Element[] = [];
    const nextMatches: Record<string, boolean> = {};

    resolvedStep.step.targets.forEach((target) => {
      const elements = Array.from(document.querySelectorAll(target.selector));
      nextMatches[target.selector] = elements.length > 0;
      elements.forEach((element) => {
        element.setAttribute(HIGHLIGHT_ATTRIBUTE, "true");
        matchedElements.push(element);
      });
    });

    setTargetMatches(nextMatches);

    return () => {
      matchedElements.forEach((element) => {
        element.removeAttribute(HIGHLIGHT_ATTRIBUTE);
      });
    };
  }, [resolvedStep]);

  if (!session || !resolvedStep) {
    return null;
  }

  const { walkthrough, step } = resolvedStep;
  const exitUrl = new URL(window.location.href);
  exitUrl.searchParams.delete("training");
  exitUrl.searchParams.delete("step");
  const exitHref = `${exitUrl.pathname}${exitUrl.search}`;

  return (
    <>
      <style>{`
        [${HIGHLIGHT_ATTRIBUTE}="true"] {
          outline: 3px solid rgba(0, 61, 165, 0.88);
          outline-offset: 4px;
          box-shadow: 0 0 0 8px rgba(0, 61, 165, 0.14);
          scroll-margin-top: 8rem;
        }
      `}</style>
      <aside
        className={`fixed top-24 z-30 w-[24rem] rounded-[28px] border border-[#cfe0f7] bg-white/98 p-5 shadow-[0_24px_60px_rgba(16,35,67,0.18)] backdrop-blur ${
          isShiftedForGenie ? "right-[35rem]" : "right-6"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--brand-primary)]">Live walkthrough</div>
            <h3 className="mt-2 text-lg font-semibold text-[color:var(--brand-ink)]">{walkthrough.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{step.body}</p>
          </div>
          <Link
            to={exitHref}
            replace
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--brand-border)] text-slate-500 transition-colors hover:bg-[color:var(--brand-page-alt)] hover:text-[color:var(--brand-ink)]"
            aria-label="Exit training mode"
          >
            <X className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 rounded-2xl bg-[color:var(--brand-page-alt)] px-4 py-3 text-sm text-slate-600">
          <div className="font-semibold text-[color:var(--brand-ink)]">
            Step {session.stepIndex + 1} of {session.totalSteps}
          </div>
          <div className="mt-1">{step.title}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[color:var(--brand-primary)] ring-1 ring-[color:var(--brand-border)]">{step.actorRole}</span>
            {step.audienceTags.map((tag) => (
              <span key={tag} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500 ring-1 ring-[#e3ecf9]">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <StatusRow
            icon={Route}
            title="Route"
            body={session.routeMatches ? "You are on the correct route for this step." : "Open the step route to align the page with the walkthrough."}
            tone={session.routeMatches ? "ok" : "warn"}
          />
          <StatusRow
            icon={BookOpenCheck}
            title="Targets"
            body={
              step.targets?.length
                ? `${Object.values(targetMatches).filter(Boolean).length} of ${step.targets.length} guided anchors are visible.`
                : "This step is orientation-only and does not require a guided target."
            }
            tone={step.targets?.length && Object.values(targetMatches).every(Boolean) ? "ok" : "neutral"}
          />
        </div>

        {step.targets?.length ? (
          <div className="mt-4 space-y-2">
            {step.targets.map((target) => (
              <div key={target.selector} className="rounded-2xl border border-[#e3ecf9] bg-[#fbfdff] px-4 py-3">
                <div className="text-sm font-semibold text-[color:var(--brand-ink)]">{target.label}</div>
                <div className="mt-1 text-xs text-slate-500">{target.selector}</div>
                <div className="mt-2 text-xs font-semibold text-[color:var(--brand-primary)]">
                  {targetMatches[target.selector] ? "Visible on this page" : "Not visible yet"}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {step.completionChecks?.length ? (
          <div className="mt-4 space-y-2">
            {step.completionChecks.map((check) => (
              <div key={check.label} className="rounded-2xl border border-[#e3ecf9] bg-white px-4 py-3 text-sm text-slate-600">
                <div className="font-semibold text-[color:var(--brand-ink)]">{check.label}</div>
                <div className="mt-1">{check.expectation ?? check.selector ?? "Review the route and narration for this step."}</div>
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to={session.stepHref}
            replace
            className="inline-flex items-center gap-2 rounded-full bg-[color:var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[color:var(--brand-primary-dark)]"
          >
            <ExternalLink className="h-4 w-4" />
            Open step route
          </Link>
          {session.previousHref ? (
            <Link
              to={session.previousHref}
              replace
              className="inline-flex items-center gap-2 rounded-full border border-[color:var(--brand-border)] bg-white px-4 py-2 text-sm font-semibold text-[color:var(--brand-primary-dark)] hover:bg-[color:var(--brand-page-alt)]"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Link>
          ) : null}
          {session.nextHref ? (
            <Link
              to={session.nextHref}
              replace
              className="inline-flex items-center gap-2 rounded-full border border-[color:var(--brand-border)] bg-white px-4 py-2 text-sm font-semibold text-[color:var(--brand-primary-dark)] hover:bg-[color:var(--brand-page-alt)]"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </aside>
    </>
  );
}

function StatusRow({
  icon: Icon,
  title,
  body,
  tone,
}: {
  icon: typeof Route;
  title: string;
  body: string;
  tone: "ok" | "warn" | "neutral";
}) {
  const toneClass = tone === "ok" ? "bg-emerald-50 text-emerald-800" : tone === "warn" ? "bg-amber-50 text-amber-800" : "bg-[color:var(--brand-page-alt)] text-slate-700";
  return (
    <div className={`rounded-2xl px-4 py-3 ${toneClass}`}>
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="h-4 w-4" />
        {title}
      </div>
      <div className="mt-1 text-sm leading-6">{body}</div>
    </div>
  );
}
