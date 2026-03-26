/**
 * Breadcrumbs: src > app > pages > HelpCenter
 * Purpose: Render the dedicated help-center route so the same content is available as a full page, not only a dialog.
 * Public contract: Exports the route-level Help Center page.
 */
import { CircleHelp } from "lucide-react";

import { HelpGuideCenter } from "../features/help-guide/HelpGuideCenter";
import { useCurrentAccess } from "../lib/accessPolicy";

export function HelpCenter() {
  const currentAccess = useCurrentAccess();
  const actorRole = currentAccess?.actor.actorRole ?? "ANALYST";

  return (
    <div className="bg-[var(--secondary)] p-6">
      <div className="mx-auto max-w-[110rem] space-y-6">
        <div className="rounded-[32px] border border-[color:var(--border)] bg-white px-6 py-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--secondary)] text-[var(--primary)]">
              <CircleHelp className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">Help Center</div>
              <h1 className="mt-2 text-3xl font-semibold text-gray-900">Documentation, walkthroughs, and training</h1>
              <p className="mt-3 max-w-4xl text-sm leading-6 text-gray-600">
                This full-page help center mirrors the shell Help Guide and adds more room for manuals, support playbooks, technical references, dummy walkthroughs, and the narrated training presentation.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-[32px] border border-[color:var(--border)] bg-white shadow-sm">
          <HelpGuideCenter actorRole={actorRole} surface="page" />
        </div>
      </div>
    </div>
  );
}