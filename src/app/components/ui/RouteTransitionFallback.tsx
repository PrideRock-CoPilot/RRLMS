/**
 * Breadcrumbs: src > app > components > ui > RouteTransitionFallback
 * Purpose: Render one consistent loading screen while lazy route modules are still loading.
 * Public contract: Exports the router fallback element used by the app shell.
 */
import { useGlobalActivity } from "../../lib/activityContext";
import { LoadingScreen } from "./LoadingScreen";

export function RouteTransitionFallback() {
  const activity = useGlobalActivity();
  const latest = activity.latest;

  return (
    <LoadingScreen
      message={latest?.label ?? "Loading page..."}
      minHeight="100vh"
      scenario={latest?.scenario ?? "dashboard"}
      quoteSeed={latest?.cacheKey ?? latest?.label}
      isRefreshingData={latest?.staleVisible ?? false}
    />
  );
}
