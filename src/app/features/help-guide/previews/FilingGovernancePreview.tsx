import { PreviewBadge, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function FilingGovernancePreview() {
  return (
    <PreviewShell
      title="Filing Governance"
      subtitle="Show structured external events, evidence links, and corrective action tracking."
      activeNav="Submission Queue"
    >
      <div className="space-y-4">
        <PreviewPanel title="External Events">
          <PreviewTable
            columns={["Date", "Stage", "Summary"]}
            rows={[
              ["2026-03-15", <PreviewBadge key="1" label="Submitted to State" tone="blue" />, "Initial filing sent to the regulator"],
              ["2026-03-17", <PreviewBadge key="2" label="Returned by State" tone="amber" />, "Technical corrections requested"],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}
