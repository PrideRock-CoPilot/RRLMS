/**
 * Breadcrumbs: src > app > components > ui > LoadingScreen
 * Purpose: Render the LoadingScreen UI module for its feature area.
 * Public contract: Exports a scenario-aware loading surface used across startup checks, routed pages, and section-level waits.
 */
import { useEffect, useMemo, useState } from "react";

import { getActivityHelperText, getActivityNarrative } from "../../lib/activityNarratives";
import { BRAND_CSS_VARS } from "../../lib/brand";
import type { ActivityScenario } from "../../lib/activityTypes";
import { LoadingSpinner } from "./LoadingSpinner";

interface LoadingScreenProps {
  /**
   * Message to display.
   * @default "Loading..."
   */
  message?: string;
  /**
   * Show as overlay (absolute positioning).
   * @default false
   */
  overlay?: boolean;
  /**
   * Minimum height for the loading container.
   */
  minHeight?: string;
  /**
   * Show progressive feedback if the load takes longer than expected.
   * @default true
   */
  showSlowHints?: boolean;
  /**
   * Scenario used to select inspired waiting copy.
   * @default "dashboard"
   */
  scenario?: ActivityScenario;
  /**
   * Optional stable seed so narrative selection does not flicker on rerender.
   */
  quoteSeed?: string;
  /**
   * When true, the user is seeing cached data elsewhere while a background refresh is still active.
   * @default false
   */
  isRefreshingData?: boolean;
}

export function LoadingScreen({
  message = "Loading...",
  overlay = false,
  minHeight,
  showSlowHints = true,
  scenario = "dashboard",
  quoteSeed,
  isRefreshingData = false,
}: LoadingScreenProps) {
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!showSlowHints) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [showSlowHints]);

  const elapsedMs = useMemo(() => Math.max(0, now - startedAt), [now, startedAt]);
  const narrative = useMemo(
    () =>
      getActivityNarrative(
        {
          scenario,
          label: message,
          cacheKey: quoteSeed ?? message,
        },
        elapsedMs,
      ),
    [elapsedMs, message, quoteSeed, scenario],
  );
  const helperText = showSlowHints
    ? getActivityHelperText(
        {
          kind: isRefreshingData ? "refresh" : "page-load",
          staleVisible: isRefreshingData,
        },
        elapsedMs,
      )
    : null;

  const containerClasses = overlay
    ? "absolute inset-0 z-40 bg-white/80 backdrop-blur-sm"
    : "w-full bg-[color:var(--brand-surface)]";

  return (
    <div
      className={`${containerClasses} flex items-center justify-center`}
      style={minHeight ? { ...BRAND_CSS_VARS, minHeight } : BRAND_CSS_VARS}
    >
      <div className="space-y-4 p-8 text-center">
        <LoadingSpinner size="lg" variant="primary" />
        <p className="font-medium text-gray-700">{message}</p>
        {helperText ? (
          <p className="mx-auto max-w-md text-sm leading-6 text-gray-500">
            {helperText}
          </p>
        ) : null}
        <p className="mx-auto max-w-lg text-sm italic text-gray-400">
          {narrative.quote}
        </p>
      </div>
    </div>
  );
}
