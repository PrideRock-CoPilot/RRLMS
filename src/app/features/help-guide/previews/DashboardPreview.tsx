import { PreviewBadge, PreviewMetricGrid, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function DashboardPreview() {
  return (
    <PreviewShell
      title="Dashboard"
      subtitle="Use the dashboard to orient a new user before drilling into a specific queue or record."
      activeNav="Dashboard"
    >
      <div className="space-y-4">
        <PreviewMetricGrid
          items={[
            { label: "My Pending Approvals", value: "12" },
            { label: "Overdue Approvals", value: "3", tone: "red" },
            { label: "Overdue Tasks", value: "4", tone: "red" },
            { label: "Upcoming Deadlines", value: "9", tone: "amber" },
          ]}
        />
        <div className="grid gap-4 xl:grid-cols-2">
          <PreviewPanel title="My Pending Approvals">
            <PreviewTable
              columns={["Submission", "Step", "Due", "SLA"]}
              rows={[
                ["SUB-2026-001", "Manager Review", "2026-03-12", <PreviewBadge key="1" label="At Risk" tone="amber" />],
                ["SUB-2026-003", "Compliance Review", "2026-04-15", <PreviewBadge key="2" label="Open" />],
              ]}
            />
          </PreviewPanel>
          <PreviewPanel title="Upcoming Deadlines">
            <PreviewTable
              columns={["Submission", "Owner", "Next Due", "State"]}
              rows={[
                ["SUB-2026-001", "Mike Chen", "2026-03-15", <PreviewBadge key="3" label="Normal" tone="green" />],
                ["SUB-2026-005", "Emily Davis", "2026-01-31", <PreviewBadge key="4" label="Overdue" tone="red" />],
              ]}
            />
          </PreviewPanel>
        </div>
      </div>
    </PreviewShell>
  );
}
