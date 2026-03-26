import { PreviewMetricGrid, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function AnalyticsPreview() {
  return (
    <PreviewShell
      title="Reports And Analytics"
      subtitle="Summarize operating patterns for leadership and cross-functional stakeholders."
      activeNav="Reports"
    >
      <div className="space-y-4">
        <PreviewMetricGrid items={[{ label: "Open Submissions", value: "27" }, { label: "At Risk", value: "6", tone: "amber" }, { label: "Completed", value: "41", tone: "green" }]} />
        <PreviewPanel title="Leadership Summary">
          <PreviewTable
            columns={["Category", "Observation"]}
            rows={[
              ["Approval Runtime", "Manager review is the current bottleneck."],
              ["Filing", "Two states have corrective action trends this month."],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}
