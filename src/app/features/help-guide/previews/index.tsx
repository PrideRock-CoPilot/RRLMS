import type { PreviewScreenKind } from "../helpGuideTypes";
import { AdminPreview } from "./AdminPreview";
import { AnalyticsPreview } from "./AnalyticsPreview";
import { ApprovalInboxPreview } from "./ApprovalInboxPreview";
import { CatalogPreview } from "./CatalogPreview";
import { DashboardPreview } from "./DashboardPreview";
import { FilingGovernancePreview } from "./FilingGovernancePreview";
import { HelpCenterPreview } from "./HelpCenterPreview";
import { ReportsAnalyticsPreview } from "./ReportsAnalyticsPreview";
import { RequestsPreview } from "./RequestsPreview";
import { SubmissionQueuePreview } from "./SubmissionQueuePreview";
import { SubmissionOverviewPreview } from "./SubmissionOverviewPreview";
import { SubmissionWorkflowPreview } from "./SubmissionWorkflowPreview";

const previewRegistry: Record<PreviewScreenKind, () => JSX.Element> = {
  dashboard: DashboardPreview,
  requests: RequestsPreview,
  catalog: CatalogPreview,
  "submission-queue": SubmissionQueuePreview,
  "submission-overview": SubmissionOverviewPreview,
  "submission-workflow": SubmissionWorkflowPreview,
  "filing-governance": FilingGovernancePreview,
  "approval-inbox": ApprovalInboxPreview,
  "reports-analytics": ReportsAnalyticsPreview,
  analytics: AnalyticsPreview,
  admin: AdminPreview,
  "help-center": HelpCenterPreview,
};

export function HelpGuideMockScreen({
  kind,
  title,
}: {
  kind: PreviewScreenKind;
  title?: string;
}) {
  const Preview = previewRegistry[kind];
  return (
    <div className="space-y-3">
      {title ? <div className="text-sm font-semibold text-[color:var(--brand-ink)]">{title}</div> : null}
      <Preview />
    </div>
  );
}
