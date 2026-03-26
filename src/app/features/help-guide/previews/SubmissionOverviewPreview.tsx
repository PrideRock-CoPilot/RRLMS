import { PreviewBadge, PreviewFieldList, PreviewPanel, PreviewShell } from "./previewShell";

export function SubmissionOverviewPreview() {
  return (
    <PreviewShell
      title="Submission Detail"
      subtitle="Use one submission record as the shared operating view for the cycle."
      activeNav="Submission Queue"
    >
      <div className="space-y-4">
        <div className="rounded-3xl border border-[color:var(--brand-border)] bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <PreviewBadge label="Manager Review" />
            <PreviewBadge label="At Risk" tone="amber" />
          </div>
          <div className="mt-3 text-2xl font-semibold text-[color:var(--brand-ink)]">Monthly Enrollment Report</div>
          <div className="mt-1 text-sm text-slate-600">Submission ID: SUB-2026-001</div>
        </div>
        <PreviewPanel title="Overview Summary">
          <PreviewFieldList
            fields={[
              ["Current Owner", "Mike Chen"],
              ["Current Step", "Manager Review"],
              ["Next Due", "2026-03-15"],
              ["Pending Approvals", "2"],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}
