import { PreviewBadge, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function ApprovalInboxPreview() {
  return (
    <PreviewShell
      title="Approval Inbox"
      subtitle="Focus reviewers on the decisions assigned to them right now."
      activeNav="Approval Inbox"
    >
      <div className="space-y-4">
        <PreviewPanel title="Current Assignments">
          <PreviewTable
            columns={["Submission", "Step", "Due", "SLA"]}
            rows={[
              ["SUB-2026-001", "Manager Review", "2026-03-12", <PreviewBadge key="1" label="At Risk" tone="amber" />],
              ["SUB-2026-003", "Compliance Review", "2026-04-15", <PreviewBadge key="2" label="Open" tone="green" />],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}
