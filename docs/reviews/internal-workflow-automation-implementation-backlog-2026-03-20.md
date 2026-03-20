# Internal Workflow Automation Implementation Backlog

Breadcrumbs: docs > reviews > internal workflow automation implementation backlog 2026 03 20

## Purpose

Translate the critical gaps identified in `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md` into an implementation backlog that engineering can estimate, sequence, and deliver.

This backlog assumes the clarified product scope:

- RRLMS is an internal tracking and collaboration system.
- The near-term goal is to replace a manual Access-database workflow with automation for approvals, reminders, escalation, document review, and auditability.
- External regulator transport and acknowledgment processing remain outside the near-term implementation plan.

## Delivery Constraints

- Preserve Databricks-managed identity as the source of authentication.
- Preserve the existing UI shell and navigation model while improving workflow depth.
- Keep request parsing, business logic, and persistence separate.
- Put new SQL in `backend/app/sql/queries/` with one file per query.
- Prefer additive schema changes and compatibility mappers where that reduces migration risk.

Technical design companion:

- `docs/reviews/approval-runtime-technical-design-2026-03-20.md`

## Backlog Overview

| Epic | Priority | Outcome |
|------|----------|---------|
| EPIC-1 | P0 | Replace rejection-as-closure with explicit remediation and clarification paths |
| EPIC-2 | P0 | Add approval policy support for reminders, escalation, delegates, and AND/OR logic |
| EPIC-3 | P0 | Deliver real outbound email and secure actionable review links |
| EPIC-4 | P1 | Embed SharePoint and Excel Online review inside submission detail |
| EPIC-5 | P1 | Model workbooks and worksheet-to-report mappings cleanly |
| EPIC-6 | P0 | Add test coverage, cutover controls, and Access-process parity checks |

## EPIC-1: Approval Outcomes And Remediation Paths

### Goal

Stop treating every rejection as terminal. A reviewer must be able to approve, deny, request clarification, note an issue, or return work for rework without destroying the submission lifecycle.

### Likely Touch Points

- `backend/app/domain/reporting_constants.py`
- `backend/app/services/submission_service_approvals.py`
- `backend/app/services/submission_enrichment.py`
- `backend/app/api/submission_routes.py`
- `backend/app/schemas/submission_requests.py`
- `src/app/features/submission-detail/SubmissionApprovalModal.tsx`
- `src/app/features/submission-detail/SubmissionWorkflowTab.tsx`
- `src/app/pages/ApprovalInbox.tsx`

### Data-Model Changes

- Add new workflow states for internal remediation, such as `AWAITING_CLARIFICATION`, `REWORK_IN_PROGRESS`, and `ESCALATED_REVIEW`.
- Add a new immutable table `RRLMS_SUBMISSION_APPROVAL_ACTIONS` with fields:
  - `id`
  - `submission_id`
  - `approval_id`
  - `action_type`
  - `action_by`
  - `action_role`
  - `comments`
  - `metadata_json`
  - `created_at`
  - `is_active`
- Keep `RRLMS_SUBMISSION_APPROVALS` as the current-state record for each active approval step, and use `RRLMS_SUBMISSION_APPROVAL_ACTIONS` as the audit-grade action log.
- Add structured remediation state on submission instances if derivation from approval actions becomes too indirect. Recommended fields:
  - `remediation_status`
  - `remediation_reason`
  - `remediation_started_at`

### API Changes

- Replace the narrow `SubmissionApprovalPayload` in `backend/app/schemas/submission_requests.py` with an action-based payload, for example:
  - `action`: `APPROVE`, `DENY`, `REQUEST_CLARIFICATION`, `NOTE_ISSUE`, `RETURN_FOR_REWORK`, `REASSIGN`
  - `comments`
  - `assignee` or `reassign_to` when applicable
  - `due_date_override` when applicable
- Add `POST /api/submissions/{submission_id}/approvals/{approval_id}/actions` as the primary approval-action endpoint.
- Add `GET /api/submissions/{submission_id}/approvals/{approval_id}/history` so the UI can render the full review trail.
- Extend `GET /api/submissions/{submission_id}` to return:
  - active remediation status
  - approval action history summary
  - blocked reason

### UI Changes

- Replace the two-choice approval modal with a review-action modal that supports:
  - Approve
  - Deny
  - Request Clarification
  - Note Issue
  - Return For Rework
  - Reassign
- Add remediation banners and chips in submission detail so users can tell whether a submission is awaiting clarification, in rework, or escalated.
- Add queue filters in Approval Inbox and Submission Queue for:
  - awaiting clarification
  - rework requested
  - escalated
  - blocked

### Service Changes

- Refactor `apply_approval_action` so `DENY` and `REQUEST_CLARIFICATION` do not set the submission to `Closed`.
- Create follow-up tasks automatically when work is returned for rework.
- Write approval actions to `RRLMS_SUBMISSION_APPROVAL_ACTIONS` for every review action, including note-only actions.
- Update submission enrichment so current-step labels and badges reflect remediation paths correctly.

### Acceptance Criteria

- Rejecting an approval no longer closes the submission automatically.
- A clarification request appears in both submission detail and approval queue views.
- Every review action is preserved as immutable history.
- Rework can be completed and sent back into approval without creating manual out-of-band notes.

## EPIC-2: Approval Policy Engine For Reminders, Escalation, Delegates, And AND/OR Logic

### Goal

Move from a single-approver, single-step model to a policy-driven approval system that supports reminder cadence, escalation thresholds, secondary approvers, delegates, and approval groups.

### Likely Touch Points

- `backend/app/sql/ddl/create_all_tables.sql`
- `backend/app/schemas/admin_requests.py`
- `backend/app/schemas/catalog_requests.py`
- `backend/app/services/submission_workflow.py`
- `backend/app/services/submission_service_sla.py`
- `backend/app/services/submission_service_approvals.py`
- `backend/app/api/config_routes.py`
- `src/app/features/report-catalog/ReportCatalogWorkflowTab.tsx`
- `src/app/features/report-catalog/reportCatalogFormModels.ts`
- `src/app/features/admin-config/AdminConfigNotificationsTab.tsx`

### Data-Model Changes

- Add `RRLMS_APPROVAL_POLICY_DEFINITIONS` with fields:
  - `id`
  - `code`
  - `name`
  - `approval_mode` with values such as `SEQUENTIAL`, `ALL`, `ANY`
  - `min_required_approvals`
  - `first_reminder_after_hours`
  - `reminder_interval_hours`
  - `max_reminders`
  - `escalate_after_hours`
  - `max_escalations`
  - `auto_reassign_after_hours`
  - `allow_delegate`
  - `escalation_role`
  - `escalation_recipients_json`
  - `is_active`
  - `created_at`
  - `updated_at`
- Add `RRLMS_SUBMISSION_APPROVAL_GROUPS` for runtime logical approval steps with fields:
  - `id`
  - `submission_id`
  - `step_order`
  - `step_name`
  - `policy_id`
  - `status`
  - `due_at`
  - `resolved_at`
  - `is_active`
- Add `RRLMS_SUBMISSION_APPROVAL_ASSIGNMENTS` for runtime assignees with fields:
  - `id`
  - `approval_group_id`
  - `assignment_type` with values such as `PRIMARY`, `SECONDARY`, `ESCALATION`, `DELEGATE`
  - `assignee_identifier`
  - `assignee_name`
  - `assignee_role`
  - `status`
  - `reminder_count`
  - `last_notified_at`
  - `escalated_at`
  - `delegated_from_assignment_id`
  - `is_active`
- Expand workflow-step JSON in report definitions to include:
  - `approval_policy_id`
  - `group_key`
  - `alternate_assignees_json`
  - `delegate_roles_json`
- Recommended migration path:
  - keep `RRLMS_SUBMISSION_APPROVALS` during transition
  - add a compatibility mapper so current screens can continue to load while the new group and assignment model is introduced

### API Changes

- Add config endpoints for approval policy management:
  - `GET /api/config/approval-policies`
  - `POST /api/config/approval-policies`
  - `PUT /api/config/approval-policies/{policy_id}`
- Extend `CatalogEntryPayload` so workflow-step payloads can carry approval policy fields.
- Extend `GET /api/catalog/{report_id}/editor` and `POST/PUT /api/catalog` so policy settings round-trip correctly.
- Extend `GET /api/approvals/pending` to return assignment-level pending work and group-level status.
- Add operational endpoints where needed for manual override actions:
  - `POST /api/submissions/{submission_id}/approvals/{assignment_id}/remind`
  - `POST /api/submissions/{submission_id}/approvals/{assignment_id}/escalate`
  - `POST /api/submissions/{submission_id}/approvals/{assignment_id}/delegate`

### UI Changes

- Add an Approval Policies admin surface. Recommended approach:
  - create a dedicated Admin Config tab instead of overloading the current notification rule form
- Extend the Report Catalog workflow editor with fields for:
  - approval mode
  - minimum approvals required
  - backup or alternate approvers
  - delegate-eligible roles
  - reminder timing
  - escalation timing
- Update Approval Inbox to show:
  - primary versus escalated work
  - reminder count
  - escalation state
  - group mode such as All Required or Any One Can Approve

### Service Changes

- Update workflow instantiation so approval groups and assignments are created from workflow-step policy settings.
- Update approval resolution logic so:
  - `ALL` requires all required assignments
  - `ANY` resolves when the minimum threshold is met
  - sequential behavior remains available for simple cases
- Update SLA and automation scans so reminders and escalations are triggered off approval-policy timing rather than a single overdue threshold.

### Acceptance Criteria

- A workflow can define any-of and all-of approval groups.
- A primary approver can time out and escalate automatically.
- A delegate or secondary approver can take over based on policy.
- Existing sequential approvals still work without regression.

## EPIC-3: Outbound Email Delivery And Secure Review Links

### Goal

Send real email notifications through the Databricks-connected runtime and provide actionable review links that land the recipient on the correct submission and approval context.

### Likely Touch Points

- `backend/app/services/notification_service.py`
- `backend/app/domain/notification_constants.py`
- `backend/app/api/config_routes.py`
- `backend/app/api/submission_routes.py`
- `backend/app/schemas/admin_requests.py`
- `backend/app/sql/ddl/create_all_tables.sql`
- `src/app/pages/EmailTemplates.tsx`
- `src/app/features/admin-config/AdminConfigNotificationsTab.tsx`
- `src/app/routes.tsx`

### Data-Model Changes

- Extend `RRLMS_NOTIFICATION_RULES` with fields for richer routing and template behavior:
  - `recipient_strategy`
  - `template_id`
  - `context_scope`
  - `is_escalation_rule`
- Extend `RRLMS_NOTIFICATION_EVENTS` with fields for delivery and review-link traceability:
  - `source_rule_id`
  - `provider_message_id`
  - `last_attempt_at`
  - `next_attempt_at`
  - `review_link_token_id`
  - `delivery_metadata_json`
- Add `RRLMS_REVIEW_LINK_TOKENS` with fields:
  - `id`
  - `token_hash`
  - `submission_id`
  - `approval_assignment_id`
  - `issued_to_identifier`
  - `issued_to_email`
  - `expires_at`
  - `consumed_at`
  - `revoked_at`
  - `created_at`
- Optional but recommended: add `RRLMS_NOTIFICATION_DELIVERY_ATTEMPTS` for immutable per-attempt delivery records.

### API Changes

- Expand `NotificationRuleCreatePayload` in `backend/app/schemas/admin_requests.py` so rules can carry recipient strategy and template references.
- Add update endpoints for notification rules because reminder and escalation policies will need editing, not only creation:
  - `PUT /api/config/notification-rules/{rule_id}`
- Add review-link resolution endpoints such as:
  - `GET /api/review-links/{token}` to validate and resolve the link target
  - `POST /api/review-links/{token}/consume` if explicit consumption tracking is needed
- Add manual resend endpoints for operations and support users:
  - `POST /api/submissions/{submission_id}/approvals/{assignment_id}/resend`

### UI Changes

- Extend the Admin Config notifications tab to show:
  - provider message IDs
  - last attempt time
  - next scheduled attempt
  - review-link issuance status
- Add copy-link and resend actions in submission detail and approval inbox.
- Extend Email Templates so preview mode can render a realistic review link and escalation context.

### Service Changes

- Replace the logging-only `_deliver_event` implementation with a real email adapter.
- Generate review-link tokens for approval-needed and escalation emails.
- Ensure the email body includes a route that eventually opens `/submission/:id` at the correct workflow context after auth.
- Record successful sends, failures, and retry metadata in the event and attempt tables.

### Acceptance Criteria

- Approval-needed emails are sent through the real provider, not just logged.
- Review links open the correct submission and approval context after auth.
- Notification events show delivery status and retry history.
- Operations users can manually resend an approval email without editing database records.

## EPIC-4: Embedded SharePoint And Excel Online Review Workspace

### Goal

Allow reviewers to inspect the source document and act on the approval in the same working session inside RRLMS.

### Likely Touch Points

- `src/app/pages/SubmissionDetail.tsx`
- `src/app/features/submission-detail/*`
- `src/app/features/report-catalog/ReportCatalogStorageTab.tsx`
- `backend/app/repositories/report_mutations.py`
- `backend/app/repositories/reports.py`
- `backend/app/api/submission_routes.py`

### Data-Model Changes

- Extend `RRLMS_REPORT_STORAGE_LINKS` with review-source metadata:
  - `source_provider`
  - `link_purpose`
  - `embed_url`
  - `site_id`
  - `drive_id`
  - `item_id`
  - `workbook_id`
  - `default_sheet_name`
  - `is_primary_review_source`
- Add `RRLMS_SUBMISSION_SOURCE_SNAPSHOTS` so each submission preserves the exact document context used at review time:
  - `id`
  - `submission_id`
  - `report_storage_link_id`
  - `source_url`
  - `embed_url`
  - `workbook_id`
  - `worksheet_name`
  - `source_version`
  - `captured_at`

### API Changes

- Extend `GET /api/submissions/{submission_id}` to return review-source context and the preferred embed URL.
- Extend `POST/PUT /api/catalog` so report storage-link payloads can carry review-source metadata.
- Add a refresh endpoint only if runtime refresh is needed after the submission starts:
  - `POST /api/submissions/{submission_id}/review-source/refresh`

### UI Changes

- Add a review panel or tab in submission detail with:
  - embedded iframe for SharePoint or Excel Online
  - fallback open-in-new-window link
  - sheet or tab label
  - last synced source version
- Update the report storage tab so admins can mark which source is the primary review surface.
- Keep approval actions visible next to the document pane rather than in a disconnected dialog.

### Service Changes

- Snapshot the selected review source when a submission is created.
- Build embed URLs safely and consistently.
- Fail closed with a clear fallback link when embed is not allowed by the provider or browser policy.

### Acceptance Criteria

- A reviewer can open a submission and see the linked source document in the same page.
- The system records which document source and tab were reviewed for that submission.
- If embed fails, the user sees a clear open-document fallback instead of a broken frame.

## EPIC-5: Workbook And Worksheet Mapping

### Goal

Model the case where one Excel workbook contains multiple report tabs, each of which maps to a separate report definition or submission obligation.

### Likely Touch Points

- `backend/app/sql/ddl/create_all_tables.sql`
- `backend/app/schemas/catalog_requests.py`
- `backend/app/repositories/report_mutations.py`
- `backend/app/repositories/reports.py`
- `src/app/features/report-catalog/*`
- `src/app/features/submission-detail/*`

### Data-Model Changes

- Add `RRLMS_SOURCE_WORKBOOKS` with fields:
  - `id`
  - `provider`
  - `workbook_name`
  - `source_url`
  - `workbook_identifier`
  - `is_active`
  - `created_at`
  - `updated_at`
- Add `RRLMS_REPORT_SOURCE_BINDINGS` with fields:
  - `id`
  - `report_id`
  - `source_workbook_id`
  - `worksheet_name`
  - `range_reference`
  - `binding_role`
  - `is_primary`
  - `created_at`
  - `updated_at`
- Add `RRLMS_SUBMISSION_SOURCE_BINDINGS` to snapshot workbook and worksheet context at submission start:
  - `id`
  - `submission_id`
  - `report_source_binding_id`
  - `workbook_version`
  - `worksheet_name`
  - `captured_at`

### API Changes

- Extend `CatalogEntryPayload` so report definitions can save workbook and worksheet bindings.
- Extend `GET /api/catalog/{report_id}/editor` to return workbook bindings and storage-link relationships together.
- Prefer extending the existing catalog save endpoints rather than introducing a separate write route unless preview or validation needs demand it.
- If preview becomes necessary, add:
  - `POST /api/catalog/{report_id}/source-bindings/preview`

### UI Changes

- Add a source-mapping section in the report catalog experience where admins can:
  - select or register a workbook
  - map one or more worksheet names to report definitions
  - designate the primary sheet for review
- Update submission detail so the document pane opens the mapped worksheet by default.
- Show a shared-workbook indicator when multiple reports point to the same source workbook.

### Service Changes

- Snapshot workbook and worksheet bindings when a submission is started so later workbook changes do not silently change historical context.
- Support impact analysis for shared workbooks so the system can tell which reports are affected when a source workbook changes.

### Acceptance Criteria

- One workbook can be linked to multiple report definitions.
- Each report definition can point to a specific worksheet or tab.
- Submission detail opens the correct tab without manual navigation.

## EPIC-6: Test Coverage, Cutover Controls, And Access-Process Parity

### Goal

Make the automated workflow safe enough to replace the current manual Access-based process without hidden regressions.

### Likely Touch Points

- `tests/e2e/`
- `backend/tests/`
- `docs/testing/`
- `docs/reviews/`

### Data-Model Changes

- No major schema is required for this epic unless cutover audit requires an import or parity table.
- If Access-rule migration needs traceability, add `RRLMS_POLICY_IMPORT_AUDIT` to track imported reminder, escalation, and approver settings.

### API Changes

- Add operational endpoints only where they help validation and support, such as:
  - `POST /api/ops/approval-automation-run`
  - `POST /api/ops/review-link-smoke-test`
- Keep these endpoints admin-only.

### UI Changes

- Add ops or admin visibility for:
  - upcoming reminders
  - upcoming escalations
  - failed deliveries
  - assignments that have no delegate or escalation path configured

### Test Work

- Add backend tests for:
  - approval action transitions
  - reminder cadence calculation
  - escalation triggering
  - delegate reassignment
  - ANY versus ALL approval-group resolution
  - review-link token validation
- Add Playwright coverage for:
  - request clarification and rework
  - resend reminder and escalation states
  - email-link landing flow after auth
  - embedded document review fallback behavior
  - workbook-tab selection
- Add cutover verification docs that compare the old Access rules to new policy definitions before rollout.

### Acceptance Criteria

- The new workflow can be demonstrated without manual database intervention.
- Reminder and escalation jobs are test-covered.
- Teams can verify that Access-based reminder and escalation behavior has been ported into policy definitions.

## Recommended Sequence

1. Deliver EPIC-1 first so denial and clarification stop breaking the workflow.
2. Deliver EPIC-2 next because reminder, escalation, delegate, and AND/OR behavior is the core automation layer.
3. Deliver EPIC-3 immediately after so the policy engine can actually notify people and issue actionable links.
4. Deliver EPIC-4 and EPIC-5 together or back to back because embedded review is much more useful once workbook and tab mapping are available.
5. Run EPIC-6 as a cross-cutting stream from the start, with final cutover readiness gates before production rollout.

## Suggested Milestones

| Milestone | Scope |
|-----------|-------|
| M1 | EPIC-1 plus schema foundations from EPIC-2 |
| M2 | EPIC-2 runtime automation and admin policy management |
| M3 | EPIC-3 outbound email, review links, and reminder jobs |
| M4 | EPIC-4 embedded review workspace |
| M5 | EPIC-5 workbook mapping and shared-workbook traceability |
| M6 | EPIC-6 parity validation and production cutover |

## Open Design Decisions

- Whether to keep `RRLMS_SUBMISSION_APPROVALS` as a compatibility layer or retire it once group and assignment tables are live.
- Whether review links should be direct one-time tokens, signed contextual links that still require Databricks auth, or both.
- Whether reminder cadence belongs only in approval policy definitions or can also be overridden per workflow step.
- Whether workbook binding should extend `RRLMS_REPORT_STORAGE_LINKS` only or use dedicated workbook tables plus storage-link references.

## Recommendation

Start by designing EPIC-1 and EPIC-2 together. The approval action model and the approval policy model should be agreed in one pass before implementation starts, because reminder cadence, escalation, delegates, and AND/OR logic all depend on the runtime approval shape.