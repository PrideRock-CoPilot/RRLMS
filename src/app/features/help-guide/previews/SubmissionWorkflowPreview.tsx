import { PreviewBadge, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function SubmissionWorkflowPreview() {
  return (
    <PreviewShell
      title="Workflow Runtime"
      subtitle="Explain assignment state, reviewer ownership, and approval controls."
      activeNav="Submission Queue"
    >
      <div className="space-y-4">
        <PreviewPanel title="Approval Assignments">
          <PreviewTable
            columns={["Step", "Assignee", "Due", "State"]}
            rows={[
              ["Manager Review", "Sarah Johnson", "2026-03-12", <PreviewBadge key="1" label="Open" />],
              ["Compliance Review", "Emily Davis", "2026-03-14", <PreviewBadge key="2" label="Waiting" tone="slate" />],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}
