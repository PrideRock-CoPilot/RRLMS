/**
 * Breadcrumbs: src > app > features > submission-queue > submissionQueueExport
 * Purpose: Build the submission queue CSV export without keeping blob logic inside the route component.
 * Public contract: Exports the submission queue CSV download helper used by the tracked page component.
 */

import type { SubmissionListItem } from "../../lib/rrlmsModels";

export function downloadSubmissionQueueCsv(rows: SubmissionListItem[]) {
  const headers = [
    "Submission ID",
    "Report Name",
    "State",
    "LOB",
    "Workflow State",
    "Current Step",
    "Current Owner",
    "Submission SLA",
    "Approval SLA",
    "Task SLA",
    "Next Due",
    "Due To State",
    "Alerts",
    "Lifecycle Flagged",
    "Lifecycle Flag Reason",
  ];
  const values = rows.map((submission) => [
    submission.submission_id,
    submission.report_name,
    submission.state,
    submission.lob,
    submission.workflow_state,
    submission.current_step_name,
    submission.current_owner_name,
    submission.submission_sla_status,
    submission.approval_sla_status,
    submission.task_sla_status,
    submission.next_due_at ?? "",
    submission.due_to_state,
    String(submission.alert_count),
    submission.lifecycle_flagged ? "Yes" : "No",
    submission.lifecycle_flag_reason,
  ]);
  const csv = [headers, ...values]
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "rrlms-submission-queue.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}
