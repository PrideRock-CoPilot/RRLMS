import { PreviewBadge, PreviewMetricGrid, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function ReportsAnalyticsPreview() {
  return (
    <PreviewShell
      title="Reports And Analytics"
      subtitle="Move from fast status reporting into deeper performance and risk patterns."
      activeNav="Reports"
    >
      <div className="space-y-4">
        <PreviewMetricGrid
          items={[
            { label: "Open Submissions", value: "27" },
            { label: "At Risk", value: "6", tone: "amber" },
            { label: "Completed", value: "41", tone: "green" },
          ]}
        />
        <div className="grid gap-4 xl:grid-cols-2">
          <PreviewPanel title="Reports Summary">
            <PreviewTable
              columns={["View", "Focus"]}
              rows={[
                ["Operational Status", "Open workload, due pressure, and completion mix"],
                ["Leadership Snapshot", "Which areas need attention before deadlines slip"],
              ]}
            />
          </PreviewPanel>
          <PreviewPanel title="Analytics Breakdown">
            <PreviewTable
              columns={["Pattern", "Signal"]}
              rows={[
                ["Approval Runtime", "Manager review is the current bottleneck"],
                ["Filing Governance", "Two states show corrective action concentration"],
              ]}
            />
          </PreviewPanel>
        </div>
        <div className="flex flex-wrap gap-2">
          <PreviewBadge label="Reports summary" />
          <PreviewBadge label="Analytics drilldown" tone="green" />
        </div>
      </div>
    </PreviewShell>
  );
}