# Approval Runtime Model Technical Design

Breadcrumbs: docs > reviews > approval runtime technical design 2026 03 20

## Purpose

Define the target approval runtime model for RRLMS before implementation starts.

This design is the source of truth for the runtime behavior behind:

- remediation and clarification paths instead of rejection-as-closure
- timed reminders for unanswered approvals
- escalation and secondary approval paths
- delegate and reassignment behavior
- AND/OR approval semantics
- compatibility with the current submission detail, approval inbox, and audit surfaces during migration

Related planning artifacts:

- `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md`
- `docs/reviews/internal-workflow-automation-implementation-backlog-2026-03-20.md`

## Implementation Update

As of March 22, 2026, the live runtime cutover has started:

- active submission detail, approval inbox, SLA, authorization, and analytics reads use native `approval_groups`, `approval_assignments`, and `approval_actions`
- `approval_steps` is retired from active runtime APIs and frontend contracts
- compatibility translation remains only for backfill and historical migration tooling, not for live submission reads

## Scope

This document covers the approval runtime model only.

Included:

- approval policy definitions
- runtime approval groups and assignments
- approval action history
- reminder and escalation automation behavior
- review-link security contract as it relates to approval context
- API and read-model changes needed to support the new runtime
- migration and compatibility strategy

Excluded:

- SharePoint and Excel Online embed details
- workbook and worksheet mapping design
- regulator transport automation
- downstream acknowledgment ingestion

## Current Implementation Summary

Today the approval runtime is a flat, sequential model:

- report definitions store `approval_path_json` and `workflow_steps_json`
- `start_submission` in `backend/app/services/submission_service_start.py` builds flat approval rows through `build_initial_approval_records`
- active approval rows live in `RRLMS_SUBMISSION_APPROVALS`
- each approval row has one approver, one role, one status, and one step order
- `apply_approval_action` in `backend/app/services/submission_service_approvals.py` only allows the single current pending approval to act
- if any approval is rejected, the submission is moved to `WORKFLOW_CLOSED`
- notification events can be queued for `APPROVAL_NEEDED`, `APPROVAL_RECORDED`, and `APPROVAL_OVERDUE`, but there is no reminder cadence or escalation engine

Current frontend contracts reflect the same shape:

- `SubmissionApprovalStep` in `src/app/lib/rrlms-models/submissionTypes.ts` represents one flat approval row
- `SubmissionApprovalPayload` in `backend/app/schemas/submission_requests.py` only supports `Approved` or `Rejected`
- report-catalog workflow steps in `src/app/features/report-catalog/reportCatalogFormModels.ts` only support one assignee per approval step

## Problems To Solve

The current model is insufficient for the target operating model because it cannot do the following safely:

- keep a submission alive when a reviewer needs clarification or rework
- issue repeated reminders on a defined cadence
- escalate unanswered approvals to managers or backup approvers
- activate secondary approvers only after timeout or manual escalation
- model `all required` versus `any one can approve` behavior
- preserve immutable action history beyond a single final status and comments field
- support secure review links that land the recipient on the correct approval context without bypassing Databricks identity

## Design Goals

1. Support remediation paths without closing the submission prematurely.
2. Separate approval policy from notification routing so timing rules and delivery rules do not collapse into one table.
3. Model runtime approvals as grouped work with one or more assignments.
4. Preserve immutable action history for every human and system action.
5. Keep the design additive so current screens can migrate incrementally.
6. Preserve Databricks-managed identity as the source of authorization.
7. Keep reminder and escalation automation idempotent and safe to rerun.

## Non-Goals

1. Bypassing Databricks authentication with public approval links.
2. Implementing email-provider specifics in this document.
3. Modeling document embed behavior in depth.
4. Migrating every historical submission to the new runtime in the first rollout.

## Core Design Decisions

### 1. Use Group + Assignment + Action, Not A Single Approval Row

The new runtime will split approval state into three layers:

- policy definition: reusable timing and resolution rules configured once
- approval group: one logical approval step for one submission
- approval assignment: one actionable or standby assignment inside the group
- approval action: immutable history of every action taken by a reviewer or the system

This replaces the current assumption that one step always maps to exactly one approver.

### 2. Keep Approval Policy Separate From Notification Rules

Reminder and escalation timing belong to approval policy, not to generic notification rules.

Notification rules should continue to answer questions like:

- which channel to use
- which recipients to target
- which template to render

Approval policy should answer questions like:

- when the first reminder is due
- how often reminders repeat
- when escalation begins
- whether the step resolves on `ALL` or `ANY`

### 3. Review Links Are Routing Hints, Not Authentication Bypass

Review links may carry a token that identifies the approval assignment and submission context, but users must still authenticate with Databricks-managed identity.

The token grants context, not trust.

### 4. Migrate With Additive Schema And Compatibility Reads

The rollout should avoid a hard cutover. New runtime tables will be added first, and the read model will expose both:

- richer approval-group data for new UI work
- a compatibility `approval_steps` projection for existing screens during migration

## Proposed Runtime Architecture

### Design-Time Configuration

Report definitions will continue to own workflow-step configuration. Approval steps will gain a policy reference and richer assignee targets.

Recommended approval workflow-step shape:

```json
{
  "step_order": 2,
  "step_type": "APPROVAL",
  "step_name": "Manager Approval",
  "approval_policy_id": "POL-MGR-ALL-24H",
  "group_key": "manager-approval",
  "assignment_targets_json": [
    {
      "assignment_type": "PRIMARY",
      "principal_type": "USER",
      "principal_identifier": "manager-1",
      "display_name": "Sarah Johnson",
      "role_name": "MANAGER"
    },
    {
      "assignment_type": "SECONDARY",
      "principal_type": "USER",
      "principal_identifier": "manager-2",
      "display_name": "Michael Patel",
      "role_name": "MANAGER"
    }
  ],
  "send_email": true,
  "email_template_id": "TMPL-DEFAULT",
  "depends_on_step": 1,
  "sla_days": 2,
  "is_required": true
}
```

Notes:

- `assignment_targets_json` supersedes the current one-assignee approval shape for new approval steps.
- compatibility mapping can still derive `assignee_name` and `assignee_role` from the first primary target until the UI fully migrates.

### Runtime Instantiation

At submission start:

1. RRLMS loads the report definition and workflow steps.
2. For each approval step that is immediately active, RRLMS creates one `approval group` record.
3. RRLMS creates one or more `approval assignment` records based on the step’s targets and policy.
4. Only actionable assignments are notified immediately.
5. Standby assignments such as `SECONDARY` or `ESCALATION` remain dormant until activated by policy or manual action.

### Runtime Resolution

An approval group resolves according to its policy:

- `SEQUENTIAL`: one actionable assignment at a time, in priority order
- `ALL`: all required actionable assignments must approve
- `ANY`: the group resolves once the minimum threshold is met

If a reviewer requests clarification or returns work for rework, the group enters a remediation state instead of closing the submission.

## Proposed Data Model

### 1. `RRLMS_APPROVAL_POLICY_DEFINITIONS`

Purpose: reusable approval timing and resolution rules.

Recommended fields:

- `id`
- `code`
- `name`
- `approval_mode` with values `SEQUENTIAL`, `ALL`, `ANY`
- `min_required_approvals`
- `first_reminder_after_hours`
- `reminder_interval_hours`
- `max_reminders`
- `escalate_after_hours`
- `max_escalations`
- `auto_reassign_after_hours`
- `allow_delegate`
- `escalation_role`
- `escalation_targets_json`
- `is_active`
- `created_at`
- `updated_at`

### 2. `RRLMS_SUBMISSION_APPROVAL_GROUPS`

Purpose: one logical approval step for one submission.

Recommended fields:

- `id`
- `submission_id`
- `workflow_step_order`
- `group_key`
- `step_name`
- `policy_id`
- `status`
- `activated_at`
- `due_at`
- `resolved_at`
- `resolution_action`
- `resolution_comments`
- `workflow_step_snapshot_json`
- `is_active`
- `created_at`
- `updated_at`

Recommended statuses:

- `PENDING`
- `ACTIVE`
- `WAITING_FOR_CLARIFICATION`
- `WAITING_FOR_REWORK`
- `ESCALATED`
- `APPROVED`
- `DENIED`
- `CANCELLED`

### 3. `RRLMS_SUBMISSION_APPROVAL_ASSIGNMENTS`

Purpose: one actionable or standby assignment inside a group.

Recommended fields:

- `id`
- `approval_group_id`
- `assignment_type` with values `PRIMARY`, `SECONDARY`, `ESCALATION`, `DELEGATE`
- `principal_type` with values `USER`, `GROUP`, `ROLE`
- `principal_identifier`
- `assignee_name`
- `assignee_role`
- `status`
- `priority_order`
- `activated_at`
- `acted_at`
- `last_notified_at`
- `next_reminder_at`
- `reminder_count`
- `escalation_level`
- `escalated_at`
- `delegated_from_assignment_id`
- `due_at`
- `is_active`
- `created_at`
- `updated_at`

Recommended statuses:

- `DORMANT`
- `PENDING`
- `APPROVED`
- `DENIED`
- `CLARIFICATION_REQUESTED`
- `REWORK_REQUESTED`
- `DELEGATED`
- `CANCELLED`
- `EXPIRED`

### 4. `RRLMS_SUBMISSION_APPROVAL_ACTIONS`

Purpose: immutable approval history for human and system actions.

Recommended fields:

- `id`
- `submission_id`
- `approval_group_id`
- `approval_assignment_id`
- `action_type`
- `action_by_identifier`
- `action_by_name`
- `action_by_role`
- `comments`
- `metadata_json`
- `created_at`
- `is_active`

Recommended action types:

- `APPROVE`
- `DENY`
- `REQUEST_CLARIFICATION`
- `NOTE_ISSUE`
- `RETURN_FOR_REWORK`
- `REMIND`
- `ESCALATE`
- `DELEGATE`
- `REASSIGN`
- `AUTO_ESCALATE`
- `AUTO_CANCEL_REMAINING`

### 5. Existing `RRLMS_SUBMISSION_APPROVALS`

Role during migration:

- remain in place for compatibility
- continue powering current screens during rollout
- be dual-written or compatibility-projected from the new runtime in phase 1

Recommended approach:

- phase 1: dual-write a flattened current-state record for active actionable assignments
- phase 2: move current screens to new response shapes
- phase 3: retire or freeze legacy writes

## State And Action Semantics

### Group Resolution Rules

#### `SEQUENTIAL`

- one assignment is `PENDING` at a time
- secondary assignments begin as `DORMANT`
- if the active assignment approves, the next assignment or workflow step activates
- if the active assignment denies or requests rework, the group moves into remediation

#### `ALL`

- all required primary assignments are `PENDING` once the group activates
- the group resolves to `APPROVED` only when every required assignment approves
- if any required assignment denies or returns for rework, the group moves into remediation
- optional assignments can be cancelled once the group resolves

#### `ANY`

- all eligible assignments may be activated together, or the minimum required set can be activated first depending on policy
- once `min_required_approvals` is met, the group resolves to `APPROVED`
- remaining pending assignments are auto-cancelled with an immutable `AUTO_CANCEL_REMAINING` action

### Remediation Behavior

When a reviewer requests clarification or returns work for rework:

- the group status becomes `WAITING_FOR_CLARIFICATION` or `WAITING_FOR_REWORK`
- the submission does not move to `Closed`
- a follow-up task can be auto-created for the analyst or owner
- the same approval group can later be reactivated after remediation, preserving full history

### Reminder And Escalation Behavior

Each actionable assignment tracks:

- `last_notified_at`
- `next_reminder_at`
- `reminder_count`
- `escalation_level`

Automation rules:

1. send the initial approval-needed notification when the assignment becomes active
2. if `now >= next_reminder_at` and the assignment is still `PENDING`, queue a reminder event and increment `reminder_count`
3. if `now >= escalate_after_hours` or reminder limits are exceeded, activate escalation targets or secondary assignments
4. record every automated action in `RRLMS_SUBMISSION_APPROVAL_ACTIONS`

## Runtime Services

### New Service: `approval_runtime_service.py`

This service should own runtime approval orchestration, rather than embedding all new logic into `submission_service_approvals.py`.

Responsibilities:

- instantiate groups and assignments from workflow-step definitions
- apply reviewer actions
- resolve group status changes
- activate dormant assignments when policy requires it
- emit compatibility approval rows for legacy reads during migration

### New Service: `approval_automation_service.py`

This service should own time-based automation.

Responsibilities:

- locate pending assignments due for reminder
- queue reminder notifications
- escalate timed-out assignments
- activate secondary or escalation assignments
- reschedule reminder metadata
- produce audit and ops summaries

### Why This Should Not Live Inside `run_sla_scan`

`run_sla_scan` is currently oriented around overdue detection for submissions, approvals, and tasks.

Reminder cadence and escalation are different concerns because they require:

- sub-day timing
- repeated actions
- activation of dormant assignments
- policy-driven thresholds rather than a single overdue boundary

The automation runner may call shared due-date helpers, but it should remain a distinct operation.

## API Design

### Config APIs

Add:

- `GET /api/config/approval-policies`
- `POST /api/config/approval-policies`
- `PUT /api/config/approval-policies/{policy_id}`

Extend existing catalog save and load APIs so workflow-step payloads support:

- `approval_policy_id`
- `assignment_targets_json`
- `group_key`

### Submission Approval APIs

Replace the narrow current payload:

```json
{
  "decision": "Approved" | "Rejected",
  "comments": "..."
}
```

With an action payload:

```json
{
  "action": "APPROVE",
  "comments": "Looks good",
  "reassign_to": null,
  "due_date_override": null,
  "metadata": {}
}
```

Add:

- `POST /api/submissions/{submission_id}/approvals/{assignment_id}/actions`
- `GET /api/submissions/{submission_id}/approval-groups`
- `GET /api/submissions/{submission_id}/approvals/{assignment_id}/history`
- `POST /api/submissions/{submission_id}/approvals/{assignment_id}/remind`
- `POST /api/submissions/{submission_id}/approvals/{assignment_id}/escalate`
- `POST /api/submissions/{submission_id}/approvals/{assignment_id}/delegate`

### Submission Detail Read Model

Extend `GET /api/submissions/{submission_id}` to return:

- `approval_groups`
- `approval_assignments`
- `approval_actions`
- `approval_steps` as a compatibility projection during migration

Recommended group read shape:

```json
{
  "id": "APG-001",
  "submission_id": "SUB-2026-001",
  "step_name": "Manager Approval",
  "approval_mode": "ALL",
  "status": "ACTIVE",
  "due_at": "2026-03-25T17:00:00Z",
  "active_assignment_count": 2,
  "resolved_assignment_count": 1,
  "is_current_group": true
}
```

Recommended assignment read shape:

```json
{
  "id": "APA-001",
  "approval_group_id": "APG-001",
  "assignment_type": "PRIMARY",
  "assignee_name": "Sarah Johnson",
  "assignee_role": "Manager",
  "status": "PENDING",
  "last_notified_at": "2026-03-21T09:00:00Z",
  "next_reminder_at": "2026-03-22T09:00:00Z",
  "reminder_count": 1,
  "is_actionable": true
}
```

## UI Read Model Strategy

### Short-Term Compatibility

Compatibility projections are now limited to backfill and historical migration tooling.

Active UI contracts should consume native approval groups, assignments, and actions directly.

### Long-Term UI Target

The UI should eventually move to native group and assignment views:

- Approval Inbox becomes assignment-focused
- Submission detail shows group summary plus nested assignments and action history
- the approval modal becomes a generic review-action modal rather than an approve-or-reject dialog

## Security And Authorization

### Assignment Authorization

An approval action is allowed only when all of the following are true:

- the user is authenticated through Databricks-managed identity
- the assignment is actionable and `PENDING`
- the user matches the assignment target directly, or is a valid delegate or escalation owner under policy
- the submission remains visible under existing authorization rules

### Review Link Contract

Review links should:

- identify the target submission and assignment context
- expire after a configurable interval
- be revocable
- never act as a substitute for app authentication

If a valid authenticated user opens a link for an assignment they are not authorized to act on, the app should open the submission context in read-only mode or show a clear access message.

## Migration Strategy

### Phase 1: Additive Schema

- add new policy, group, assignment, and action tables
- add new query files and repository methods
- do not remove `RRLMS_SUBMISSION_APPROVALS`

### Phase 2: Dual-Write For New Submissions

- `start_submission` creates new approval groups and assignments
- compatibility approval rows are also created or projected for legacy screens
- only new submissions use the new runtime at first

### Phase 3: New Read Model

- extend submission detail and pending approvals APIs with native runtime data
- migrate frontend screens incrementally to group and assignment views

Implementation status:

- completed for active submission detail and approval inbox flows
- active runtime responses no longer include `approval_steps`

### Phase 4: Action Endpoint Cutover

- move UI writes from `decision` payloads to action payloads
- preserve legacy endpoint compatibility only as a thin adapter if needed temporarily

### Phase 5: Legacy Retirement

- stop dual-writing once the UI and exports consume native runtime data
- retire or freeze `RRLMS_SUBMISSION_APPROVALS` writes

Implementation status:

- active reads, authorization checks, SLA scans, and analytics now read native runtime assignments
- legacy approval projections remain only outside live runtime flows

### Historical Data Strategy

Recommended first-release rule:

- do not backfill open historical submissions automatically
- keep legacy submissions on the old model until they are closed, or migrate them with a separate controlled tool later

This reduces rollout risk significantly.

## Failure And Concurrency Model

### Idempotency

Reminder and escalation jobs must be safe to rerun.

Rules:

- never send a reminder unless `now >= next_reminder_at`
- update reminder metadata immediately after queueing the event
- record the automation action before or atomically with scheduling the next reminder

### Concurrent Approval Actions

Two users must not be able to resolve the same actionable assignment successfully.

Implementation rule:

- use guarded updates that only succeed when the assignment is still `PENDING`
- if the guarded update affects zero rows, return HTTP `409`

This matches the current optimistic behavior already used for actioning only the current pending step.

## Observability And Testing

### Required Telemetry

- reminders queued per run
- escalations triggered per run
- assignments activated per escalation level
- review-link validation failures
- action conflicts resulting in `409`
- submissions currently in clarification or rework

### Required Tests

Backend:

- `SEQUENTIAL`, `ALL`, and `ANY` group resolution
- clarification and rework paths
- reminder scheduling and rescheduling
- escalation activation of dormant assignments
- guarded concurrent action handling

End-to-end:

- request clarification and return-for-rework flows
- reminder resend and escalation visibility
- assignment-level inbox behavior
- review-link routing after authentication

## Open Questions

1. Should `ANY` approvals activate all candidate assignments immediately or only a primary subset first?
2. Should delegates be chosen only from policy-allowed roles or from explicit assignment targets?
3. Should reminder cadence be stored only on approval policy or allow per-step overrides in report workflow?
4. Should `RRLMS_SUBMISSION_APPROVALS` be dual-written or generated on read during migration?

## Recommendation

Approve this document as the technical baseline for EPIC-1 and EPIC-2 before implementation begins.

The first code changes should then be limited to:

1. additive schema and repository work for policy, group, assignment, and action tables
2. action-payload changes for approval decisions
3. a compatibility read path that keeps current screens functional while the new UI is built
