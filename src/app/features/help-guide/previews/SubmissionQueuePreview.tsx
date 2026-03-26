import { PreviewBadge, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function SubmissionQueuePreview() {
  return (
    <PreviewShell
      title="Submission Queue"
      subtitle="Track live reporting work by owner, step, and deadline pressure."
      activeNav="Submission Queue"
    >
      <div className="space-y-4">
        <PreviewPanel title="Active Reporting Work">
          <PreviewTable
            columns={["Submission", "Report", "Owner", "Due", "State"]}
            rows={[
              [
                "SUB-2026-001",
                "Monthly Enrollment Report",
                "Mike Chen",
                "2026-03-15",
                <PreviewBadge key="1" label="Manager Review" tone="amber" />,
              ],
              [
                "SUB-2026-004",
                "Claims Exception Summary",
                "Avery Patel",
                "2026-03-22",
                <PreviewBadge key="2" label="On Track" tone="green" />,
              ],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}