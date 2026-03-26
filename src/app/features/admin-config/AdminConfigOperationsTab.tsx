/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigOperationsTab
 * Purpose: Render operational SLA and export-job controls outside the AdminConfig route file.
 * Public contract: Exports the operations tab used by the AdminConfig page.
 */
import type { AdminExportJobRecord } from "../../lib/rrlmsModels";

type AdminConfigOperationsTabProps = {
  exportJobs: AdminExportJobRecord[];
  onArchiveExportJob: (exportJobId: string) => Promise<void> | void;
  onRunApprovalAutomation: () => Promise<void> | void;
  onRunBackgroundAutomation: () => Promise<void> | void;
  onRunSlaScan: () => Promise<void> | void;
};

export function AdminConfigOperationsTab({
  exportJobs,
  onArchiveExportJob,
  onRunApprovalAutomation,
  onRunBackgroundAutomation,
  onRunSlaScan,
}: AdminConfigOperationsTabProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h4 className="mb-2 font-semibold text-gray-800">Background Automation</h4>
        <p className="mb-4 text-sm text-gray-600">
          Run the unattended workflow pass that scans SLAs, processes approval reminders and escalations,
          and delivers queued notification events without needing an active user session.
        </p>
        <button
          onClick={() => void onRunBackgroundAutomation()}
          className="rounded bg-[color:var(--brand-primary-dark)] px-4 py-2 text-white hover:bg-[var(--primary)]"
        >
          Run Background Automation
        </button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h4 className="mb-2 font-semibold text-gray-800">SLA Scan</h4>
        <p className="mb-4 text-sm text-gray-600">
          Run the backend workflow scan that recalculates overdue submission,
          task, and approval SLA states and queues any new alert events.
        </p>
        <button
          onClick={() => void onRunSlaScan()}
          className="rounded bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
        >
          Run SLA Scan
        </button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h4 className="mb-2 font-semibold text-gray-800">Approval Automation</h4>
        <p className="mb-4 text-sm text-gray-600">
          Run reminder and escalation automation for native approval assignments.
        </p>
        <button
          onClick={() => void onRunApprovalAutomation()}
          className="rounded bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
        >
          Run Approval Automation
        </button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h4 className="mb-2 font-semibold text-gray-800">Data Management</h4>
        <p className="mb-4 text-sm text-gray-600">
          Seed and scenario-reset operations were prototype utilities.
          Production-safe operational jobs should run from documented backend
          workflows, not from ad hoc UI actions.
        </p>
        <button
          disabled
          className="cursor-not-allowed rounded bg-gray-300 px-4 py-2 text-white"
        >
          Managed Outside This UI
        </button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h4 className="mb-2 font-semibold text-gray-800">Export Jobs</h4>
        <p className="mb-4 text-sm text-gray-600">
          Archive completed or obsolete export jobs to keep the operational
          queue focused on active artifacts.
        </p>
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-white">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Requested
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Format
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Requested By
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {exportJobs.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {job.requestedAt}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {job.type}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {job.format}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {job.status}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {job.requestedBy}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <button
                      type="button"
                      data-testid={`archive-export-job-${job.id}`}
                      onClick={() => void onArchiveExportJob(job.id)}
                      className="rounded bg-red-600 px-3 py-1.5 text-xs text-white hover:bg-red-700"
                    >
                      Archive
                    </button>
                  </td>
                </tr>
              ))}
              {exportJobs.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No active export jobs are available to archive.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
