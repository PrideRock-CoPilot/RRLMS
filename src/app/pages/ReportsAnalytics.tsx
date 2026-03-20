/**
 * Breadcrumbs: src > app > pages > ReportsAnalytics
 * Purpose: Orchestrate the ReportsAnalytics page without burying domain logic in JSX.
 * Public contract: Exports the route-level page component for this feature.
 */
import { Navigate } from "react-router";

export function ReportsAnalytics() {
  return <Navigate to="/analytics" replace />;
}
