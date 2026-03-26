# Regulatory Source Map

Use this file to rebuild domain context quickly before reviewing workflow behavior.

## Business direction

- `docs/insight/end to end reporting.md`
- `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md`
- `WORKFLOW_PROGRESSION.md`

## Approval design

- `docs/reviews/approval-runtime-technical-design-2026-03-20.md`
- `backend/app/services/approval_runtime_service.py`
- `backend/app/services/approval_runtime_models.py`
- `backend/app/services/review_link_service.py`
- `src/app/pages/ApprovalInbox.tsx`
- `src/app/features/submission-detail/SubmissionWorkflowTab.tsx`

## Submission lifecycle

- `backend/app/services/submission_service.py`
- `backend/app/services/submission_service_reads.py`
- `backend/app/services/submission_service_sla.py`
- `backend/app/services/submission_timeline.py`
- `src/app/pages/SubmissionQueue.tsx`
- `src/app/pages/SubmissionDetail.tsx`

## Report and request setup

- `src/app/features/report-catalog/`
- `src/app/features/requests/`
- `backend/app/services/request_service.py`
- `backend/app/repositories/requests.py`

## Audit and evidence

- `backend/app/repositories/submission_activity.py`
- `backend/app/lib/batched_audit_writer.py`
- `docs/security/repo-threat-model.md`
