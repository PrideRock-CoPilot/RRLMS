/**
 * Breadcrumbs: src > app > pages > Requests
 * Purpose: Orchestrate the Requests route without burying intake-workflow state or large markup in the page file.
 * Public contract: Exports the route-level Requests page component.
 */

import { RequestsWorkspace } from "../features/requests/RequestsWorkspace";

export function Requests() {
  return <RequestsWorkspace />;
}
