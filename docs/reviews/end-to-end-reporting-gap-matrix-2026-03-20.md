# End-to-End Reporting Gap Matrix

Breadcrumbs: docs > reviews > end to end reporting gap matrix 2026 03 20

## Purpose

Assess the current RRLMS implementation against the requirements described in `docs/insight/end to end reporting.md`, using the clarified product direction that RRLMS is an internal tracking and collaboration tool rather than a regulator transport platform.

Date: 2026-03-20

Source artifact:
- `docs/insight/end to end reporting.md`

Scope clarification used for this review:
- RRLMS is intended to track the internal reporting lifecycle end to end.
- External regulator transport automation, acknowledgment parsing, and trading-partner connectivity are future optional scope, not the current product bar.
- Reviewers should be able to receive email notifications, open actionable URLs, view submission context, and approve, deny, request clarification, or note issues.
- Source documents are expected to live in SharePoint or Excel Online.
- One workbook may contain multiple report tabs that map to separate report submissions.

## Method

- Reviewed the implemented report catalog, submission lifecycle, approval, task, SLA, audit, notification, storage-link, and submission-detail flows across frontend and backend.
- Used targeted repo searches for `approval_link`, `send_email`, `notification`, `SharePoint`, `iframe`, `workbook`, `sheet`, `tab`, `clarification`, `Rejected`, and related lifecycle markers.
- Validated the currently implemented internal workflow using repository build and test commands.

Verification completed:
- `npm run build` - passed
- `python -m compileall backend/app` - passed
- `python -m unittest discover backend/tests -v` - passed, 22 tests
- `npx playwright test tests/e2e/submission-workflow.spec.ts --project=chromium` - passed, 3 tests

## Status Legend

- Supported: implemented and validated by code and, where noted, by automated tests.
- Partial: enabling structure exists, but the requirement is not complete enough for reliable production use.
- Missing: no substantive implementation was found for the required behavior.

## Executive Summary

RRLMS already has a solid internal workflow foundation. It can define reports, create submission instances, route approvals, manage tasks, surface SLA risk, retain artifacts, store comments, record lifecycle actions, and maintain an audit trail. That makes it viable today as an internal control plane for teams that still handle document review and email coordination manually.

Against the clarified internal-only target, the main gaps are no longer regulator transport adapters or EDI acknowledgments. The real delivery gaps are more operational:

- approval rejection currently closes a submission instead of routing it into a remediation or clarification loop
- reviewer decisions are limited to Approved or Rejected
- notification delivery is modeled, but actual outbound email is not implemented
- there is no reminder cadence that resends approval emails until a step is resolved
- there is no escalation chain, secondary approver activation, or timeout-based reassignment path
- approval logic is strictly one-current-step-at-a-time and does not support AND/OR approval semantics
- approval links are placeholder-only and generated in deprecated configuration UI
- SharePoint links are stored, but there is no embedded SharePoint or Excel Online review surface
- the data model does not represent one workbook feeding multiple report tabs or multiple report submissions

That means the current product is close to the intended internal-tracking role, but it still needs targeted workflow, automation, email, document-review, and document-model enhancements before it fully matches the desired operating model or fully replaces the current manual Access-based process.

## Requirement Matrix

### Internal Lifecycle Tracking

| ID | Internal Requirement | Status | Current Evidence | Gap / Impact | Delivery Priority |
|----|----------------------|--------|------------------|--------------|-------------------|
| LIF-01 | Track the core submission lifecycle from internal work through state submission, return, resubmission, acceptance, and closure | Supported | Workflow states are defined in `backend/app/domain/reporting_constants.py`; lifecycle actions are applied in `backend/app/services/submission_service_lifecycle.py`; the end-to-end flow is exercised in `tests/e2e/submission-workflow.spec.ts` | Strong baseline for internal tracking | Maintain |
| LIF-02 | Track operational events such as extension requests, extension approvals, returns, sanctions, and related reopen activity | Supported | Submission actions include extension, return, acceptance, sanction, close, and resubmission behavior in `backend/app/domain/submission_action_constants.py` and `backend/app/services/submission_service_lifecycle.py` | Strong support for the named lifecycle events already modeled | Maintain |
| LIF-03 | Track a broader exception taxonomy for delayed, blocked, clarification-needed, documentation-missing, and other internal issue paths | Partial | The product has comments, notes, tasks, alerts, and generic lifecycle reasons, but no structured exception taxonomy across submission states | Teams would rely on free-text comments and inconsistent action usage for many operational exceptions | High |
| LIF-04 | Approval denial should route work into remediation instead of hard-closing the submission | Missing | `backend/app/services/submission_service_approvals.py` sets a rejected approval to `WORKFLOW_CLOSED` and `status = "Closed"` | This directly conflicts with the stated need for clear deny and rework paths | Critical |
| LIF-05 | Surface current work, risk, due dates, and pending approvals in operational queues | Supported | Queue filters and summaries exist in `src/app/pages/SubmissionQueue.tsx`; approval work queue exists in `src/app/pages/ApprovalInbox.tsx`; SLA scanning exists in `backend/app/services/submission_service_sla.py` | Internal triage and visibility are already strong | Maintain |
| LIF-06 | Preserve a unified operational record of lifecycle actions, comments, artifacts, activity, and audit events | Supported | Submission actions, comments, activity, artifacts, and audit tables are present in `backend/app/sql/ddl/create_all_tables.sql`; these flows are exercised in `tests/e2e/submission-workflow.spec.ts` | Evidence exists, though it is spread across multiple sections of the UI | Maintain |

### Reviewer Collaboration and Decisions

| ID | Internal Requirement | Status | Current Evidence | Gap / Impact | Delivery Priority |
|----|----------------------|--------|------------------|--------------|-------------------|
| REV-01 | Configure and route internal approvals by step, owner, and SLA | Supported | Report workflow and approval metadata are configured in `src/app/features/report-catalog/ReportCatalogWorkflowTab.tsx`; approval steps are materialized and worked in `src/app/features/submission-detail/SubmissionWorkflowTab.tsx` and `src/app/pages/ApprovalInbox.tsx` | Strong base for sequential internal review routing | Maintain |
| REV-02 | Support reviewer decisions beyond Approved and Rejected, including request clarification and note without final decision | Partial | The approval modal in `src/app/features/submission-detail/SubmissionApprovalModal.tsx` and the approval form model in `src/app/features/submission-detail/submissionDetailModels.ts` only allow `Approved` or `Rejected`; comments are supported | Clarification and notation are only implicit via comments, not modeled as real workflow actions | Critical |
| REV-03 | Preserve approval history and decision comments for later audit and handoff | Supported | Approval history UI exists in `src/app/pages/ApprovalHistory.tsx`; approval comments are saved by `backend/app/services/submission_service_approvals.py` | Decision evidence is retained for current approve or reject behavior | Maintain |
| REV-04 | Let reviewers note issues and collaborate without forcing a terminal approval decision | Partial | Submission comments and report notes exist, and comments can be added in the submission detail experience | There is no explicit reviewer-side action for note, clarify, or return-for-rework while keeping the approval step open | High |
| REV-05 | Support secondary approvers, delegates, or escalation approvers when the primary approver does not respond | Missing | Approval records in `backend/app/sql/ddl/create_all_tables.sql` only store one approver name and role; workflow step models in `src/app/features/report-catalog/reportCatalogFormModels.ts` only capture one assignee or approver per step | There is no modeled backup approver, delegate, or escalation owner to keep the workflow moving automatically | Critical |
| REV-06 | Support approval policies such as all-of, any-of, and mixed AND/OR approval groups | Missing | Approval action handling in `backend/app/services/submission_service_approvals.py` only allows the single current pending step to act; workflow progression in `backend/app/services/submission_workflow.py` instantiates approvals by step order | The current model is sequential-only and cannot represent parallel approvals, quorum approvals, or alternate approver groups | Critical |

### Notifications and Action Links

| ID | Internal Requirement | Status | Current Evidence | Gap / Impact | Delivery Priority |
|----|----------------------|--------|------------------|--------------|-------------------|
| NTF-01 | Manage reusable email templates with approval-related merge fields | Supported | Email template management exists in `src/app/pages/EmailTemplates.tsx`; documented merge fields include `{{APPROVAL_LINK}}`, `{{APPROVER_NAME}}`, `{{REPORT_NAME}}`, and related context | Good content and template foundation | Maintain |
| NTF-02 | Queue notifications for approval-needed, approval-recorded, and SLA events | Supported | Notification events are stored in `RRLMS_NOTIFICATION_EVENTS`; queueing is handled in `backend/app/services/notification_service.py`; approval and SLA services call into that queue | Strong event-model foundation | Maintain |
| NTF-03 | Send real outbound emails using the Databricks-connected runtime instead of logging-only dispatch | Partial | `backend/app/services/notification_service.py` can queue and dispatch events, but `_deliver_event` only logs and marks status rather than sending mail | Outbound email behavior is not production-ready yet | Critical |
| NTF-04 | Generate secure, actionable review URLs that lead recipients into the correct submission and approval context | Partial | The app has a real route at `src/app/routes.tsx` for `/submission/:id`; template fields include `{{APPROVAL_LINK}}`; the legacy approval tab generates a hard-coded sample link in `src/app/features/report-catalog/reportCatalogFormWorkflowActions.ts` | Current links are placeholders and are not tied to a production-safe review or authentication flow | Critical |
| NTF-05 | Retain dispatch status, attempts, and failure information for reviewer emails | Partial | `RRLMS_NOTIFICATION_EVENTS` stores channel, recipients, status, attempts, error message, and sent timestamp in `backend/app/sql/ddl/create_all_tables.sql` | The data model exists, but it is not yet backed by real delivery, bounce, or click behavior | High |
| NTF-06 | Resend unanswered approval emails on a defined cadence until the step is resolved or escalated | Missing | The SLA scan in `backend/app/services/submission_service_sla.py` can queue a generic overdue approval event, but `backend/app/services/notification_service.py` suppresses repeated open events of the same trigger and does not encode reminder cadence rules | There is no explicit resend schedule such as every day, every three days, or until timeout | Critical |
| NTF-07 | Escalate unanswered approvals after defined thresholds to managers, secondary approvers, or higher-level reviewers | Missing | Notification triggers in `backend/app/domain/notification_constants.py` are limited to needed, recorded, and overdue events; no escalation-specific trigger or routing model was found | Escalation still depends on manual monitoring rather than automation | Critical |

### Automation and Manual-Process Replacement

| ID | Internal Requirement | Status | Current Evidence | Gap / Impact | Delivery Priority |
|----|----------------------|--------|------------------|--------------|-------------------|
| AUT-01 | Automatically create downstream tasks and approvals based on workflow progression rules | Supported | Workflow progression in `backend/app/services/submission_workflow.py` auto-creates tasks and approval steps when dependencies complete | Useful automation foundation already exists | Maintain |
| AUT-02 | Replace the current manual Access-database coordination with rule-driven reminders, escalations, reassignment, and approval routing | Partial | Submission lifecycle tracking, tasks, approvals, SLA scanning, and notification queueing are already in the product | The most manual parts of the current process, especially reminders, escalation, fallback approval, and document review, are not yet automated | Critical |
| AUT-03 | Let teams define timing policies for first reminder, repeat reminder, escalation cutoff, and auto-reassignment | Missing | Workflow steps store `sla_days`, but no reminder or escalation policy fields were found in `src/app/features/report-catalog/reportCatalogFormModels.ts` or the approval schema | Automation cannot be tuned to match current operating procedures or replace the Access database rules fully | Critical |

### Document Access and Review Surface

| ID | Internal Requirement | Status | Current Evidence | Gap / Impact | Delivery Priority |
|----|----------------------|--------|------------------|--------------|-------------------|
| DOC-01 | Register SharePoint or OneDrive source locations for reports | Supported | Report storage links are modeled in `backend/app/repositories/report_mutations.py`; the storage UI supports `SHAREPOINT` in `src/app/features/report-catalog/ReportCatalogStorageTab.tsx` | The app can already point a report to SharePoint-hosted content | Maintain |
| DOC-02 | Display the source document inside the submission review experience by embedding SharePoint or Excel Online | Missing | No iframe-based or embedded document-review surface was found in `src/app/pages/SubmissionDetail.tsx` or the submission-detail feature modules | Reviewers must leave the app and navigate documents manually | Critical |
| DOC-03 | Allow a reviewer to inspect the document and take an approval action in the same working session | Partial | Submission detail already combines workflow, comments, artifacts, and filing history; approval action exists in `SubmissionApprovalModal.tsx` | The app lacks a document pane, so review context and decision context are still split across systems | High |
| DOC-04 | Retain uploaded evidence and support artifacts tied to the submission | Supported | Artifact storage is modeled in `RRLMS_SUBMISSION_ARTIFACTS`, surfaced in the submission detail feature, and covered by `tests/e2e/submission-workflow.spec.ts` | Internal evidence handling is already usable | Maintain |

### Workbook and Report Modeling

| ID | Internal Requirement | Status | Current Evidence | Gap / Impact | Delivery Priority |
|----|----------------------|--------|------------------|--------------|-------------------|
| WRK-01 | Keep report definitions separate from submission instances so one report can recur by period | Supported | Report definitions and submission instances are separate concepts in `backend/app/sql/ddl/create_all_tables.sql`, the report catalog, and the submission queue | Good foundation for recurring report operations | Maintain |
| WRK-02 | Model one workbook as a shared source document that can back multiple report definitions or submissions | Missing | Storage links identify source URLs, but no entity was found for a workbook object shared by multiple report records | Teams cannot formally represent a single Excel workbook that feeds several report submissions | Critical |
| WRK-03 | Record the worksheet, tab, or slice of a workbook that belongs to a specific report submission | Missing | Searches for workbook-tab metadata in `backend/app` and `src/app` found no source-document sheet or tab fields tied to reports or submissions | Multi-tab workbooks cannot be mapped cleanly to individual report obligations | Critical |
| WRK-04 | Preserve shared-document traceability when one workbook revision affects multiple report submissions | Partial | Shared source URLs can be stored through report storage links | There is no version-aware linkage between a workbook revision and the multiple submission instances it affects | High |

### Audit and Governance

| ID | Internal Requirement | Status | Current Evidence | Gap / Impact | Delivery Priority |
|----|----------------------|--------|------------------|--------------|-------------------|
| GOV-01 | Retain an immutable audit trail for key workflow actions | Supported | `RRLMS_AUDIT_LOG` exists in `backend/app/sql/ddl/create_all_tables.sql`; workflow services record state transitions and other activity | Good base for internal governance | Maintain |
| GOV-02 | Retain evidence across approvals, lifecycle changes, comments, and artifacts | Supported | Approval comments, submission activity, comments, actions, and artifacts are all persisted and surfaced in the current UI | Internal control evidence is already captured across the major workflow surfaces | Maintain |
| GOV-03 | Prove when reviewer emails were sent and what link or action path was issued | Partial | Notification records hold recipients, subject, body, status, attempts, and sent time | The proof layer is incomplete until real outbound delivery and real action-link generation exist | High |
| GOV-04 | Keep access control aligned with Databricks-managed identity rather than app-local sign-in | Supported | Current repo guardrails and access controls are built around Databricks-managed identity and role-gated operations | This aligns with the intended runtime model for emailed review links | Maintain |

### Testing and Operational Readiness

| ID | Internal Requirement | Status | Current Evidence | Gap / Impact | Delivery Priority |
|----|----------------------|--------|------------------|--------------|-------------------|
| TST-01 | Validate the core internal workflow through automated end-to-end tests | Supported | `tests/e2e/submission-workflow.spec.ts` covers submission creation, tasks, artifacts, comments, approvals, filing actions, return, resubmission, acceptance, and closure | The current baseline workflow is test-backed | Maintain |
| TST-02 | Validate backend behavior for runtime, security, and repository support | Supported | `python -m unittest discover backend/tests -v` passed 22 backend tests | Good baseline for non-UI safety checks | Maintain |
| TST-03 | Add automated tests for real email dispatch, secure review links, and clarification or remediation decisions | Missing | No tests were found for an emailed review-link flow or for richer approval outcomes beyond approve or reject | High-risk workflow additions would currently ship without regression protection | Critical |
| TST-04 | Add automated tests for SharePoint or Excel Online review surfaces and multi-tab workbook mapping | Missing | No end-to-end or backend coverage was found for embedded document review or workbook-tab modeling | The highest-value collaboration enhancements are not yet testable | High |

## Fit Assessment By Deployment Scenario

| Scenario | Decision | Reason |
|----------|----------|--------|
| Internal reporting workflow with manual document review and human-managed external filing | Go | The app already supports report setup, submission creation, approvals, tasks, artifacts, comments, SLAs, and manual lifecycle tracking |
| Internal workflow with emailed reviewer notifications, reminder cadence, escalation, and in-app deep links | Go with targeted enhancements | Notification queuing, templates, and submission routes exist, but real email delivery, resend policy, escalation paths, alternate approvers, and production-safe review links still need implementation |
| Internal workflow with SharePoint or Excel Online review embedded inside the app | Go with targeted enhancements | SharePoint links are modeled, but there is no embedded document surface yet |
| Internal workflow that must fully replace a manual Access-based approval tracker | Go with targeted enhancements | The app already covers tracking and audit basics, but automation policies for reminders, escalation, delegation, and AND/OR approval logic are still missing |
| Internal workflow where one workbook feeds multiple report tabs and separate submissions | No-go until model changes | The current data model does not represent workbook-to-report or worksheet-to-submission mapping |
| Automated regulator transport, acknowledgments, or EDI reconciliation | Out of current scope | Those capabilities are not required for the internal-tracking product definition and should not drive the near-term roadmap |

## Recommended Delivery Sequence

1. Replace rejection-as-closure with explicit remediation paths such as deny, request clarification, note issue, and return for rework.
2. Add an approval policy model that supports reminder cadence, escalation thresholds, secondary approvers, delegates, and AND/OR approval semantics.
3. Add a structured exception taxonomy so delays, missing documentation, sanctions, state returns, and other operational issues are tracked consistently instead of only through comments.
4. Implement real outbound email delivery through the Databricks-connected runtime while preserving notification attempts, status, and failures in `RRLMS_NOTIFICATION_EVENTS`.
5. Generate authenticated, production-safe review URLs that open the correct submission context in `/submission/:id` and record what action path was issued.
6. Add a SharePoint or Excel Online review surface in submission detail so reviewers can inspect the source document and act without leaving the app.
7. Extend the data model to represent a shared workbook plus worksheet or tab mappings so one Excel document can support multiple report submissions cleanly.
8. Add targeted backend and end-to-end tests for the new remediation, escalation, email, deep-link, document-review, and workbook-mapping flows before broad rollout.

Companion implementation backlog:
- `docs/reviews/internal-workflow-automation-implementation-backlog-2026-03-20.md`

## Bottom Line

With the clarified internal-only scope, RRLMS is already close to the intended solution. It can support internal tracking today, but not yet in the fully automated and collaborative way described for reviewer reminder cadences, escalation paths, alternate approvers, AND/OR approval logic, email links, embedded SharePoint review, and multi-tab workbook mapping.

The next phase should focus on those workflow and collaboration gaps, not on regulator transport automation.