import { PreviewBadge, PreviewMetricGrid, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function CatalogPreview() {
  return (
    <PreviewShell
      title="Report Catalog"
      subtitle="Show the approved library of report definitions and the controlled start-submission action."
      activeNav="Report Catalog"
    >
      <div className="space-y-4">
        <PreviewMetricGrid items={[{ label: "Total Reports", value: "42" }, { label: "Active", value: "37", tone: "green" }, { label: "Inactive", value: "5", tone: "amber" }]} />
        <PreviewPanel title="Catalog Definitions">
          <PreviewTable
            columns={["Report", "Payor", "State", "Frequency", "Status"]}
            rows={[
              ["RPT-001 Monthly Enrollment Report", "Medicaid", "MN", "Monthly", <PreviewBadge key="1" label="Active" tone="green" />],
              ["RPT-002 Quarterly Financial Summary", "Medicare", "TX", "Quarterly", <PreviewBadge key="2" label="Active" tone="green" />],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}
