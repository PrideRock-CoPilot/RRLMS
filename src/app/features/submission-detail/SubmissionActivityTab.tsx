/**
 * Breadcrumbs: src > app > features > submission-detail > submission activity tab
 * Purpose: Render the submission activity timeline tab without keeping the timeline markup in the route.
 * Public contract: Exports the activity tab component for the submission detail feature.
 */
import type { ReactNode } from "react";
import { Clock } from "lucide-react";

import type { SubmissionActivityRecord } from "../../lib/rrlmsModels";
import { EmptyPanelState, SectionPanel } from "./submissionDetailUi";

type SubmissionActivityTabProps = {
  activityLog: SubmissionActivityRecord[];
  commentsPanel: ReactNode;
};

export function SubmissionActivityTab({
  activityLog,
  commentsPanel,
}: SubmissionActivityTabProps) {
  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(24rem,1fr)]">
      <SectionPanel
        title="Activity Timeline"
        icon={<Clock className="h-5 w-5 text-[var(--primary)]" />}
      >
        {activityLog.length === 0 ? (
          <EmptyPanelState message="No workflow activity has been recorded for this submission yet." />
        ) : (
          <div className="max-h-[28rem] space-y-4 overflow-y-auto pr-1">
            {activityLog.map((activity) => (
              <div key={activity.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="mt-2 h-2.5 w-2.5 rounded-full bg-[var(--primary)]" />
                  <div className="mt-1 h-full w-0.5 bg-gray-200" />
                </div>
                <div className="flex-1 pb-4">
                  <p className="text-sm font-semibold text-gray-800">{activity.action}</p>
                  <p className="mt-1 text-sm text-gray-600">{activity.details}</p>
                  <p className="mt-1 text-xs text-gray-500">{activity.actor} / {activity.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionPanel>

      {commentsPanel}
    </div>
  );
}
