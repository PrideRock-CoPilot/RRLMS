/**
 * Breadcrumbs: src > app > components > ui > GlobalActivityIndicator
 * Purpose: Show a subtle, non-blocking header icon while Databricks-backed work is in flight.
 * Public contract: Exports the header activity indicator used in the main app chrome.
 */
import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";

import { useGlobalActivity } from "../../lib/activityContext";
import {
  getActivityHelperText,
  getActivityNarrative,
} from "../../lib/activityNarratives";

export function GlobalActivityIndicator() {
  const activity = useGlobalActivity();
  const latest = activity.latest;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!latest) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [latest]);

  const elapsedMs = latest ? Math.max(0, now - latest.startedAt) : 0;
  const helperText = latest ? getActivityHelperText(latest, elapsedMs) : null;
  const narrative = useMemo(
    () => (latest ? getActivityNarrative(latest, elapsedMs) : null),
    [elapsedMs, latest],
  );

  if (!latest) {
    return null;
  }

  const title = [
    latest.label,
    helperText,
    narrative?.quote,
  ]
    .filter((value): value is string => typeof value === "string" && value.trim() !== "")
    .join("\n");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={title}
      title={title}
      data-testid="global-activity-indicator"
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white shadow-sm"
    >
      <Save className="h-4 w-4 animate-pulse" />
      <span className="absolute right-2 top-2 flex h-2.5 w-2.5 items-center justify-center">
        <span className="absolute inline-flex h-2.5 w-2.5 animate-ping rounded-full bg-white/55" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
      </span>
    </div>
  );
}
