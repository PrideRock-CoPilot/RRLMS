import { useCallback, useEffect, useState } from "react";

import { buildTrainingStepHref } from "./helpGuidePaths";
import { getWalkthroughStep } from "./helpGuideRegistry";

const PAGE_WALKTHROUGH_LAUNCHERS_STORAGE_PREFIX = "rrlms.page-walkthrough-launchers";
const PAGE_WALKTHROUGH_LAUNCHERS_EVENT = "rrlms:page-walkthrough-launchers";

type RouteLauncherDefinition = {
  matches: (pathname: string) => boolean;
  walkthroughId: string;
  stepId: string;
  buttonTitle: string;
};

export type PageWalkthroughLauncher = {
  walkthroughId: string;
  walkthroughTitle: string;
  stepId: string;
  stepTitle: string;
  href: string;
  buttonTitle: string;
};

const ROUTE_LAUNCHERS: RouteLauncherDefinition[] = [
  {
    matches: (pathname) => pathname === "/",
    walkthroughId: "executive-summary-overview",
    stepId: "dashboard-overview",
    buttonTitle: "Launch the executive summary from Dashboard",
  },
  {
    matches: (pathname) => pathname === "/requests",
    walkthroughId: "executive-summary-overview",
    stepId: "requests-overview",
    buttonTitle: "Launch the executive summary from Requests",
  },
  {
    matches: (pathname) => pathname === "/report-catalog",
    walkthroughId: "executive-summary-overview",
    stepId: "catalog-overview",
    buttonTitle: "Launch the executive summary from Report Catalog",
  },
  {
    matches: (pathname) => pathname === "/submission-queue",
    walkthroughId: "executive-summary-overview",
    stepId: "submission-queue-overview",
    buttonTitle: "Launch the executive summary from Submission Queue",
  },
  {
    matches: (pathname) => pathname.startsWith("/submission/"),
    walkthroughId: "executive-summary-overview",
    stepId: "submission-detail-overview",
    buttonTitle: "Launch the executive summary from Submission Detail",
  },
  {
    matches: (pathname) => pathname === "/approval-inbox",
    walkthroughId: "executive-summary-overview",
    stepId: "approval-inbox-overview",
    buttonTitle: "Launch the executive summary from Approval Inbox",
  },
  {
    matches: (pathname) => pathname === "/reports",
    walkthroughId: "executive-summary-overview",
    stepId: "reports-overview",
    buttonTitle: "Launch the executive summary from Reports",
  },
  {
    matches: (pathname) => pathname === "/analytics",
    walkthroughId: "executive-summary-overview",
    stepId: "analytics-overview",
    buttonTitle: "Launch the executive summary from Analytics",
  },
  {
    matches: (pathname) => pathname === "/approval-history",
    walkthroughId: "executive-summary-overview",
    stepId: "approval-history-overview",
    buttonTitle: "Launch the executive summary from Approval History",
  },
  {
    matches: (pathname) => pathname === "/audit-log",
    walkthroughId: "executive-summary-overview",
    stepId: "audit-log-overview",
    buttonTitle: "Launch the executive summary from Audit Log",
  },
  {
    matches: (pathname) => pathname === "/admin/email-templates",
    walkthroughId: "executive-summary-overview",
    stepId: "email-templates-overview",
    buttonTitle: "Launch the executive summary from Email Templates",
  },
  {
    matches: (pathname) => pathname === "/admin-config",
    walkthroughId: "executive-summary-overview",
    stepId: "admin-config-overview",
    buttonTitle: "Launch the executive summary from Admin Configuration",
  },
];

function normalizePathname(pathname: string) {
  if (!pathname) {
    return "/";
  }
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function buildPreferenceStorageKey(actorEmail: string) {
  return `${PAGE_WALKTHROUGH_LAUNCHERS_STORAGE_PREFIX}:${actorEmail.trim().toLowerCase()}`;
}

export function readPageWalkthroughLaunchersEnabled(actorEmail: string) {
  if (typeof window === "undefined" || !actorEmail.trim()) {
    return true;
  }

  try {
    const storedValue = window.localStorage.getItem(buildPreferenceStorageKey(actorEmail));
    return storedValue === null ? true : storedValue === "true";
  } catch {
    return true;
  }
}

export function writePageWalkthroughLaunchersEnabled(actorEmail: string, enabled: boolean) {
  if (typeof window === "undefined" || !actorEmail.trim()) {
    return;
  }

  try {
    window.localStorage.setItem(buildPreferenceStorageKey(actorEmail), String(enabled));
    window.dispatchEvent(
      new CustomEvent(PAGE_WALKTHROUGH_LAUNCHERS_EVENT, {
        detail: { actorEmail: actorEmail.trim().toLowerCase(), enabled },
      }),
    );
  } catch {
    // Ignore storage failures and keep the current session setting in memory.
  }
}

export function usePageWalkthroughLaunchersEnabled(actorEmail: string) {
  const normalizedActorEmail = actorEmail.trim().toLowerCase();
  const [enabled, setEnabled] = useState(() => readPageWalkthroughLaunchersEnabled(normalizedActorEmail));

  useEffect(() => {
    setEnabled(readPageWalkthroughLaunchersEnabled(normalizedActorEmail));
  }, [normalizedActorEmail]);

  useEffect(() => {
    if (typeof window === "undefined" || !normalizedActorEmail) {
      return;
    }

    function handleStorage(event: StorageEvent) {
      if (event.key !== buildPreferenceStorageKey(normalizedActorEmail)) {
        return;
      }
      setEnabled(event.newValue === null ? true : event.newValue === "true");
    }

    function handlePreferenceChange(event: Event) {
      const customEvent = event as CustomEvent<{ actorEmail?: string; enabled?: boolean }>;
      if (customEvent.detail?.actorEmail !== normalizedActorEmail) {
        return;
      }
      setEnabled(customEvent.detail.enabled !== false);
    }

    window.addEventListener("storage", handleStorage);
    window.addEventListener(PAGE_WALKTHROUGH_LAUNCHERS_EVENT, handlePreferenceChange as EventListener);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(PAGE_WALKTHROUGH_LAUNCHERS_EVENT, handlePreferenceChange as EventListener);
    };
  }, [normalizedActorEmail]);

  const updateEnabled = useCallback(
    (nextEnabled: boolean) => {
      setEnabled(nextEnabled);
      writePageWalkthroughLaunchersEnabled(normalizedActorEmail, nextEnabled);
    },
    [normalizedActorEmail],
  );

  return { enabled, setEnabled: updateEnabled };
}

export function getPageWalkthroughLauncher(pathname: string) {
  const normalizedPathname = normalizePathname(pathname);
  const definition = ROUTE_LAUNCHERS.find((entry) => entry.matches(normalizedPathname));
  if (!definition) {
    return null;
  }

  const resolved = getWalkthroughStep(definition.walkthroughId, definition.stepId);
  if (!resolved) {
    return null;
  }

  return {
    walkthroughId: resolved.walkthrough.id,
    walkthroughTitle: resolved.walkthrough.title,
    stepId: resolved.step.id,
    stepTitle: resolved.step.title,
    href: buildTrainingStepHref(resolved.walkthrough.id, resolved.step),
    buttonTitle: definition.buttonTitle,
  } satisfies PageWalkthroughLauncher;
}