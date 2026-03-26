import { PreviewMetricGrid, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function RequestsPreview() {
  return (
    <PreviewShell
      title="Requests"
      subtitle="Show how intake work is captured before it becomes active reporting work."
      activeNav="Requests"
    >
      <div className="space-y-4">
        <PreviewMetricGrid items={[{ label: "Open Items", value: "18" }, { label: "In Review", value: "6", tone: "amber" }, { label: "Closed", value: "4", tone: "green" }]} />
        <PreviewPanel title="Ad Hoc Queue">
          <PreviewTable
            columns={["Request", "Owner", "Status", "Next Action"]}
            rows={[
              ["ADHOC-2026-001", "Mike Chen", "In Review", "Validate source file"],
              ["ADHOC-2026-004", "Emily Davis", "Open", "Assign state contact"],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}
