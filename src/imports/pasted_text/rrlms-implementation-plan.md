
RRLMS Prioritized Implementation Plan
Executive summary
The Regulatory Reporting Lifecycle Management System (RRLMS) is defined (in the provided Needs Analysis) as a centralized enterprise web application for governing the end-to-end lifecycle of regulatory report submissions across a multi-state Medicaid and Exchange portfolio—covering metadata governance, scheduling, workflow/task orchestration, approvals/attestations, submission/extension/resubmission tracking, document linkage, operational/compliance reporting, auditability, and security. 

The same document is explicit about what RRLMS is not: it must remain independent of report generation and state submission portals, and it will not ingest/transform report data or populate templates. 

The current partial implementation is a front-end shell with two pages:

Report Catalog with a basic “Create Report Definition” form plus an “Existing Definitions” table, but it shows “TypeError: Failed to fetch”, indicating no working API connectivity. 
Submission Calendar / Queue with a date range “Generate Submission Instances” control plus a queue table, also showing “TypeError: Failed to fetch”. 
The plan below converts the Needs Analysis and the current UI into an implementation-ready backlog and 6-sprint roadmap. It prioritizes an MVP vertical slice that directly supports the document’s success criteria:

single source of truth for report definitions and submission instances,
automated schedule generation and due date calculation (business-day and holiday logic),
configurable workflow with tasks and approvals history,
immutable, audit-ready lifecycle history with server-side RBAC. 
Inputs, constraints, and assumptions
Primary inputs used (highest priority)
RRLMS Application Needs Analysis v1.0 (draft), 2026-03-02 (authoritative source of requirements, scope, acceptance criteria, and open items). 
Current UI snapshots:
Report Catalog page (fields, table columns, and “Failed to fetch”). 
Submission Queue page (generate controls, table columns, and “Failed to fetch”). 
Design tokens / look-and-feel are embedded in the HTML/CSS (colors, fonts, layout).
Hard constraints from the Needs Analysis
Out of scope: automated submission to state portals; populating state templates; data ingestion; transformation/calculation of report data. 
Architectural constraints:
web-based enterprise application,
relational model for transactional integrity,
workflow/state-machine driven design,
separation between metadata, workflow, and reporting layers. 
Audit and history constraints: immutable history (no overwrite), timestamped actions, user attribution, exportable audit trails, configurable retention/archiving. 
Security constraints: RBAC, SSO, separation of duties, read-only audit role, row-level security, security event logging. 
Explicit “open items” that must be resolved during design
The Needs Analysis lists unresolved design items that must be handled (preferably via configuration, not code): build vs configure decision, holiday calendar approach, SLA standardization, long-term retention strategy. 

Implementation assumptions (explicitly tagged)
[ASSUMPTION] Database: PostgreSQL Global Development Group PostgreSQL is the primary OLTP store, chosen to support consistent relational constraints plus optional DB-enforced row-level security. Row Security Policies are supported via ALTER TABLE ... ENABLE ROW LEVEL SECURITY and CREATE POLICY ... USING / WITH CHECK. 
[ASSUMPTION] API error format: adopt RFC 9457 Problem Details (application/problem+json) to standardize API errors. 
[ASSUMPTION] Idempotency strategy: use uniqueness constraints plus request idempotency semantics and optional Idempotency-Key for command endpoints; HTTP defines “idempotent methods” and why retry safety matters. 
[ASSUMPTION] SSO/AuthN: implement SSO using OpenID Connect (an identity layer on top of OAuth 2.0), with a local dev stub until enterprise IdP hookup. 
[ASSUMPTION] Correlation IDs / tracing: adopt W3C Trace Context (traceparent, tracestate) so requests can be correlated across UI/API/jobs for troubleshooting. 
[ASSUMPTION] CI/CD security baseline: align the pipeline to National Institute of Standards and Technology NIST SSDF practices (SP 800-218). 
[ASSUMPTION] Supply chain controls: adopt SLSA SLSA controls as a maturity target for build provenance and artifact integrity. 
[ASSUMPTION] E2E testing: use Microsoft Playwright for cross-browser end-to-end tests. 
Current implementation assessment
What exists now (UI surface area)
Report Catalog page

“Create Report Definition” includes these fields: Name, State Report ID, Market/State, LOB, Frequency (Monthly/Quarterly/Annual/Ad Hoc), Assigned Analyst, Description. 
“Existing Definitions” table columns: Internal ID, Name, State, LOB, Frequency, Version. 
Page displays “TypeError: Failed to fetch” (no working API connection). 
Submission Calendar / Queue page

“Generate Submission Instances” has Start date, End date, Generate button. 
Queue table columns: Report, Period, State, Due to State, Action. 
Page displays “TypeError: Failed to fetch”. 
Look-and-feel constraints for UI consistency
The HTML defines a consistent design system that should be preserved in wireframes and new screens:

Brand tokens (CSS variables) include background/surfaces/line/text and brand greens (brand, brand-strong, accent) and a danger color.
Typography uses “Space Grotesk” for headings and “IBM Plex Sans” for body.
Layout uses a 240px side nav, a top bar with a dark green gradient, and panel-based content with rounded corners and subtle shadows.
What is not evidenced as implemented
Nothing in the provided UI snapshots evidences:

workflow/state machine, tasks, approvals, rejection loops, escalation rules, extension/resubmission tracking, sanctions/fines tracking, artifact linking, reporting/analytics, immutable audit/event storage, SSO integration, or server-side RBAC enforcement.
This is a critical gap because the Needs Analysis positions these capabilities as core objectives and acceptance criteria. 

Requirements gap analysis and prioritization
Requirement-to-current-status mapping (concise)
Requirement ID	Status	Current proof
FR-1 Report Master Data	Partial UI only	Create form + empty list + fetch fail 
FR-2 Scheduling	Partial UI only	Generate control + empty queue + fetch fail 
FR-3 Workflow/Tasks	Missing	Not present in UI
FR-4 Review/Approve/Reject	Missing	Not present in UI
FR-5 Submission/Extension/Resubmission	Missing	Not present in UI
FR-6 Docs/Artifacts	Missing	Not present in UI
FR-7 Reporting/Analytics	Missing	Not present in UI
DA-1 Immutable history + audit log	Missing	Not present in UI
SEC-1 SSO + RBAC + SoD + RLS	Missing (UI-only role picker is not enforcement)	UI shows role selector only 
NFRs + Integrations	Missing	Not present in UI

All of these requirements are explicitly defined in the Needs Analysis and must be designed/implemented to meet the stated objectives and acceptance criteria. 

Current vs required fields (requested comparison tables)
Report Definition data elements (FR-1.1) vs current UI
Data element	Required	Present now
Name	Yes	Yes 
Market/State	Yes	Yes 
LOB	Yes	Yes 
Frequency	Yes	Yes 
Year type	Yes	No
Internal Report ID (system generated)	Yes	Table column only 
Business owner(s) and SME(s)	Yes	No
Approval requirements	Yes	No
SLA definitions	Yes	No
Links to BRD/RMP/templates	Yes	No
Data sources / vendor deps (reference)	Yes	No

These required elements are explicitly listed in FR‑1.1 and must be supported with validation and history retention. 

Submission key dates (FR-2.1) vs current UI
Key date	Required	Present now
Period start/end	Yes	Period column only 
Due to State	Yes	Yes (column) 
Due to Plan	Yes	No
Internal Data Ready	Yes	No
Internal Delivery Date (IDD)	Yes	No

The Needs Analysis requires due date calculation with business-day/holiday exceptions and audit-able overrides. 

Prioritized feature table (top items to ship)
Feature	Priority	Effort
API connectivity + fix “Failed to fetch”	P0	M (8)
Report Definitions full model + validation + history	P0	L (13)
Submission generation + due date rules (business day/holiday)	P0	XL (21)
Workflow state machine + transitions + task generation	P0	XL (21)
Append-only audit/event log + export	P0	L (13)
Server-side RBAC + row-level security strategy	P0	XL (21)

These map directly to the document’s objectives (source of truth, automation, workflow, immutable audit, security). 

Enhanced prioritized module backlog with acceptance criteria and tests
Backlog items are grouped by the modules requested in your prompt and map to the Needs Analysis requirements, acceptance criteria, and constraints. 

Estimates are provided as story points + T‑shirt size, with dependencies and sample test cases.

Report Master Data
RMD-1 Report definition CRUD with required fields and value-domain validation

Description: Implement FR‑1 secure, centralized report definitions with server-side validation of required fields and value domains (e.g., state/frequency). 
Priority: P0
Estimate: 13 pts (L)
Dependencies: SEC‑2, AUD‑1
Acceptance criteria:
Authorized users can create/view/update/retire report definitions. 
Required fields are enforced; invalid domain values are rejected. 
Each change is timestamped, user-attributed, and retained as history. 
Test cases:
Create report missing required fields → 400 with Problem Details. 
Invalid frequency/state → 400 with pointer-style error details. 
Analyst attempts update on restricted endpoint → 403. 
RMD-2 Retire-not-delete and historical protection

Description: Enforce “reports with historical submissions cannot be deleted; they can be retired/inactivated.” 
Priority: P0
Estimate: 8 pts (M)
Dependencies: SUB‑1, DB schema
Acceptance criteria:
Delete is disallowed; retire transitions status only. 
Retired reports remain searchable for audit/reporting. 
Test cases:
Delete endpoint returns 405/409 Problem Details. 
Retired report cannot generate new instances unless explicitly allowed. 
RMD-3 Governance metadata: owners/SMEs, approval requirements, SLAs

Description: Implement FR‑1.1 governance elements: business owners/SMEs, approval requirements, SLA definitions. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: ADM‑2 (code lists), WFT‑1
Acceptance criteria:
Multiple owners/SMEs supported. 
Approval requirements drive workflow stages (e.g., Plan Approval required or skipped). 
Test cases:
A “requires Plan Approval” report generates submissions whose workflow includes Plan Approval. 
RMD-4 Report-level artifact references (BRD/RMP/templates)

Description: Support links to BRD/RMP/templates as references (SharePoint URLs + metadata). 
Priority: P1
Estimate: 8 pts (M)
Dependencies: DOC‑1, SEC‑3
Acceptance criteria:
Links can be attached at report level; changes are audit logged. 
Test cases:
Unauthorized role sees masked link. 
Submission Scheduling
SCH-1 Submission instance generation by frequency and period

Description: Implement FR‑2 generation of submission records for each reporting period per report definition. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: RMD‑1, DB schema
Acceptance criteria:
Instances are uniquely identified and linked to parent report definition. 
Duplicate generation is prevented by constraints and idempotent behavior. 
Test cases:
Generate for same report/period twice → no duplicates created (same results). 
SCH-2 Due date engine with business-day and holiday exceptions

Description: Implement configured due date rules for internal/external due dates; support business-day logic and holiday exceptions. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: ADM‑3 (holiday calendars), AUD‑1
Acceptance criteria:
Computes Internal Data Ready, IDD, Due to Plan, Due to State. 
Holiday calendar is configurable and applied in calculations. 
Test cases:
Due date landing on holiday shifts per configured rule. 
SCH-3 Manual date overrides with reason codes and full audit trail

Description: Authorized users can override dates with reason codes/comments; old/new must be captured. 
Priority: P0
Estimate: 8 pts (M)
Dependencies: AUD‑1, ADM‑2
Acceptance criteria:
Override requires reason code; action recorded for audit and troubleshooting. 
Test cases:
Override without reason code → 400 Problem Details. 
SCH-4 Background job for rolling generation

Description: Generate rolling future instances (e.g., 6–12 months) and ensure job retry safety. 
Priority: P2
Estimate: 13 pts (L)
Dependencies: NFR‑3, NFR‑4
Workflow/Tasks
WFT-1 Configurable workflow state machine (baseline states)

Description: Implement baseline workflow states and configurability rules per report type/LOB/state. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: ADM‑1, RMD‑3
Acceptance criteria:
Baseline states exist: Analyst Production → Regulatory Review → Business Owner Review → Plan Approval (if required) → Submitted to State → Closed. 
Workflow can vary within governance constraints (config-driven). 
Test cases:
A “no Plan Approval” report follows path that skips Plan Approval. 
WFT-2 Task templates and automatic task creation on state entry

Description: Auto-create and assign tasks when a submission enters a workflow state; due dates derive from schedule. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: SCH‑2, SEC‑3, AUD‑1
Acceptance criteria:
Tasks are created/assigned on state entry. 
Task due dates can be overridden only with audit. 
Test cases:
Transition into Regulatory Review creates review task assigned to manager role/queue. 
WFT-3 Rework cycles and escalation rules

Description: Support multiple review cycles and escalation when tasks are overdue by thresholds/routes. 
Priority: P1
Estimate: 13 pts (L)
Dependencies: INT‑1, ADM‑1, NFR‑4
Test cases:
Reject in Business Owner Review returns to configured prior state while preserving history. 
Review/Approval
APR-1 Pass/fail decisions per stage with attribution and immutable history

Description: Record pass/fail outcomes with timestamps and user attribution; retain prior decisions. 
Priority: P0
Estimate: 8 pts (M)
Dependencies: WFT‑1, AUD‑1
Acceptance criteria:
Pass/fail is recorded for each review stage. 
Decisions are non-destructive; never overwritten. 
Test cases:
Re-approval creates a new decision record rather than overwriting. 
APR-2 Rejection reason codes (required) + optional notes

Description: Enforce rejection reasons (code list) with optional free text notes. 
Priority: P0
Estimate: 5 pts (M)
Dependencies: ADM‑2
Test cases:
Reject without reason code → 400 Problem Details. 
APR-3 Multi business owner approvals (when required)

Description: Support multiple business owners per submission where required. 
Priority: P1
Estimate: 13 pts (L)
Dependencies: RMD‑3
APR-4 Plan Approval / Compliance attestation

Description: Implement final attestation step when required with specific role permissions. 
Priority: P1
Estimate: 8 pts (M)
Dependencies: SEC‑2, WFT‑1
Submission Tracking
SUB-1 Submission event capture (date + method)

Description: Record initial submission date and submission method (reference-only). 
Priority: P0
Estimate: 8 pts (M)
Dependencies: WFT‑1, AUD‑1
Test cases:
Transition to “Submitted to State” requires method payload and creates event record. 
SUB-2 Extension request tracking

Description: Track extension requests and outcomes (approved/denied + dates) with reasons. 
Priority: P1
Estimate: 13 pts (L)
Dependencies: ADM‑2, AUD‑1
SUB-3 Resubmission child events

Description: Create resubmission records as child events linked to parent submission; record reasons/outcomes. 
Priority: P1
Estimate: 13 pts (L)
Dependencies: AUD‑1
SUB-4 Sanctions/fines tracking with additional entitlements

Description: Track sanctions/fines (amount, reason, status); treat as sensitive fields requiring extra role entitlements. 
Priority: P2
Estimate: 13 pts (L)
Dependencies: SEC‑4
Documents/Artifacts
DOC-1 Artifact links for submissions and tasks (SharePoint URLs + metadata)

Description: Attach documents/store links at submission and task level; capture URL + metadata and audit link activity. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: SEC‑3, AUD‑1
Test cases:
Add/replace link produces audit events and a visible timeline entry. 
DOC-2 Version-aware link history (add/remove/replace events)

Description: Maintain version-aware history of attachments/links (evented), not destructive updates. 
Priority: P1
Estimate: 8 pts (M)
Dependencies: DOC‑1, AUD‑1
DOC-3 RBAC masking for unauthorized roles

Description: Permissions for viewing linked artifacts follow RBAC; mask link for unauthorized roles. 
Priority: P1
Estimate: 5 pts (M)
Dependencies: SEC‑3
Reporting/Analytics
REP-1 Operational reporting

Description: Upcoming/overdue submissions, workload by analyst/role, workflow bottlenecks; filterable and exportable. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: WFT‑2, SCH‑2, SEC‑3
Test cases:
Filters by state/LOB/type/owner/time; respects security constraints. 
REP-2 Compliance/risk reporting

Description: On-time vs late, rejection/resubmission trends, SLA adherence, sanctions/fines history. 
Priority: P1
Estimate: 21 pts (XL)
Dependencies: APR‑1, SUB‑2, SUB‑4
REP-3 Exports (CSV/XLSX/PDF) under access control

Description: Export formats required; ensure exports respect row-level security and role constraints. 
Priority: P1
Estimate: 13 pts (L)
Dependencies: SEC‑3
Audit
AUD-1 Append-only audit log with required minimum fields

Description: Implement audit log capturing entity type/id, action, old/new values, actor, actor role, UTC timestamp, channel, and reason/comments (minimum). 
Priority: P0
Estimate: 13 pts (L)
Dependencies: SEC‑2
Test cases:
Every create/update/transition/approve/reject/attach emits an audit record. 
AUD-2 Audit export by submission and time window

Description: Export audit trails for submissions/time windows to reduce audit effort. 
Priority: P0
Estimate: 8 pts (M)
Dependencies: AUD‑1
AUD-3 Configurable retention and archiving of closed submissions

Description: Retention rules configurable by entity type; archive closed submissions while searchable; soft-delete only where permitted with retained audit trail. 
Priority: P1
Estimate: 13 pts (L)
Dependencies: ADM‑4
Security/RBAC
SEC-1 SSO authentication (OIDC) with enterprise policy hooks

Description: Integrate with enterprise identity provider (SSO), map groups/claims to roles; enforce MFA per policy. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: Enterprise IdP coordination
Notes: OIDC is an identity layer on top of OAuth 2.0 enabling clients to verify end-user identity. 
SEC-2 Server-side RBAC enforcement on every API and UI action

Description: Enforce authorization server-side; UI role picker is not sufficient to satisfy SEC-1.
Priority: P0
Estimate: 21 pts (XL)
Dependencies: SEC‑1 (or dev stub), AUD‑1
Test cases:
Unauthorized transition/approval attempt → 403 + security event log entry.
SEC-3 Row-level security strategy

Description: Enforce row-level security for submissions/tasks based on assignment, role, state, LOB, market. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: DB schema, SEC‑2
Notes: PostgreSQL row security policies define which rows are visible/modifiable via policy expressions. 
SEC-4 Session management + inactivity timeouts + security event logging

Description: Implement session and inactivity standards and log security events (auth, permission denials, admin changes). 
Priority: P1
Estimate: 13 pts (L)
Notes: OWASP logging guidance emphasizes logging auth successes/failures and authorization failures and protecting logs from misuse. 
Integrations
INT-1 Email notifications and reminders (T‑30/T‑14/T‑7/T‑1) + escalation notices

Description: Provide configurable reminders and escalation notifications; log all notifications for audit/troubleshooting. 
Priority: P1
Estimate: 21 pts (XL)
Dependencies: SCH‑2, WFT‑3, NFR‑4
INT-2 Calendar event generation for milestones (optional)

Description: Optionally generate calendar events for IDD, due-to-plan, due-to-state; log generation. 
Priority: P2
Estimate: 13 pts (L)
INT-3 SharePoint conventions

Description: Store SharePoint links and context; SharePoint remains system of record for artifacts. 
Priority: P1
Estimate: 5 pts (M)
Admin/Config
ADM-1 Workflow configuration (states/transitions/task templates) UI + APIs

Description: Provide admin configuration screens for workflow definitions, to meet “config-driven rules” principle. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: WFT‑1, SEC‑2, AUD‑1
ADM-2 Code lists (rejection reasons, override reasons, event types)

Description: Central code lists required for rejection reasons and overrides. 
Priority: P0
Estimate: 8 pts (M)
Dependencies: AUD‑1
ADM-3 Holiday calendar management

Description: Implement holiday calendar source selection (explicit open item) as configuration with audit trails. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: SCH‑2
ADM-4 Retention/archiving configuration

Description: Make retention rules configurable by entity type (explicit requirement) and enforce soft-delete rules. 
Priority: P1
Estimate: 13 pts (L)
Non-functional requirements
NFR-1 Observability baseline (health checks, correlation IDs, metrics, alerts)

Description: Implement health checks, logs with correlation IDs, metrics for schedule generation/notifications/transitions, and alerting on failures affecting deadlines. 
Priority: P0
Estimate: 13 pts (L)
Notes: W3C Trace Context defines standard headers to propagate distributed tracing context. 
NFR-2 Logging and log management practices

Description: Implement robust security log management aligned to guidance; protect logs from tampering and misuse. 
Priority: P0
Estimate: 8 pts (M)
Notes: NIST SP 800-92 provides guidance on log management, including developing and maintaining log management practices. 
NFR-3 CI/CD secure SDLC controls

Description: Implement CI/CD checks consistent with SSDF practices for reducing vulnerabilities and improving secure development outcomes. 
Priority: P0
Estimate: 13 pts (L)
NFR-4 Supply chain integrity maturity target

Description: Adopt SLSA framework as target for provenance/build integrity controls over time. 
Priority: P1
Estimate: 8 pts (M)
NFR-5 Performance and scalability

Description: Ensure task/dashboard views load within enterprise UI standards and system scales to additional states/LOBs/volume. 
Priority: P1
Estimate: 13 pts (L)
Six-sprint roadmap
The roadmap assumes 6 sprints of 2 weeks each and targets an MVP vertical slice first, aligned with the Needs Analysis objectives and success criteria. 

Sprint foundation
Goal: remove “Failed to fetch,” stand up a minimal backend + database + migrations, and establish observability scaffolding.
Deliverables:
Backend skeleton with /health and structured logging + correlation IDs.
DB migration framework and base schema scaffolding. 
UI API client wrapper + environment config; Report Catalog list endpoint wired. 
Risks:
Environment/CORS misconfig can block UI-to-API; treat as sprint exit criteria.
Sprint master data
Goal: implement FR‑1 fully enough to serve as the system-of-record for report definitions with history and retire-not-delete. 
Deliverables:
RMD‑1, RMD‑2, partial RMD‑3 (owners/SMEs)
AUD‑1 baseline audit events for report CRUD. 
UI: Report Catalog create/list/update working end-to-end. 
Risks:
Governance fields scope creep; keep “minimum required in FR‑1.1” as baseline. 
Sprint scheduling
Goal: implement submission instance generation and due date rule engine with holiday awareness. 
Deliverables:
SCH‑1, SCH‑2, SCH‑3
UI: Submission Queue generates and lists instances with Due to State at minimum. 
Risks:
Holiday calendar approach is an explicit open item; deliver config-based mechanism even if initial data is manual. 
Sprint workflow vertical slice
Goal: deliver workflow state machine, transitions, and tasks, plus a basic Submission Detail screen. 
Deliverables:
WFT‑1, WFT‑2
Submission Detail (read-only first): key dates, current state, tasks, history timeline. 
SEC‑2 baseline server-side RBAC enforcement for transitions. 
Risks:
Separation-of-duties nuances require stakeholder validation and possibly per-LOB variance. 
Sprint approvals and artifacts
Goal: approvals/rejections with full decision history + artifact links; build audit viewer/export pathway. 
Deliverables:
APR‑1, APR‑2
DOC‑1, DOC‑2
AUD‑2 export for a submission/time window. 
Risks:
Link masking rules and sensitive data policies must be implemented carefully. 
Sprint reporting and hardening
Goal: operational reporting + exports + security hardening and NFR baseline completion. 
Deliverables:
REP‑1, REP‑3
SEC‑3 row-level security implementation (app layer + optional DB RLS).
NFR‑1 observability baseline complete; CI/CD secure checks aligned with SSDF.
Risks:
Reporting performance may require read-optimized views and indexing; scope carefully. 
Data model and append-only audit/event strategy
Data model principles (directly mapped to Needs Analysis)
Relational model for transactional integrity. 
Immutable history / non-destructive lifecycle: do not overwrite prior states/decisions; retain full lifecycle history for audit. 
Audit log minimum fields (entity/action/old+new/actor+role/UTC/channel/reason). 
Configurable retention and searchable archiving for closed submissions. 
Core table set (proposed)
report_definition + related governance tables (owners/SMEs, approval requirements, SLA definition references)
submission_instance + key date fields
workflow_definition / workflow_state / workflow_transition
task and task_history
decision (pass/fail, reason code, actor)
submission_event (submitted, extension, resubmission, fine assessed)
artifact_link (entity-scoped link + metadata + event history)
audit_event (append-only audit trail)
Append-only strategy
Use two layers of “history”:

Domain history tables where it matters (state transitions, decisions, submission events, link events). These are inherently append-only (new row per event). 
A universal append-only audit_event capturing the minimum required fields for every significant change, including overrides and rejections. 
This satisfies “immutable history” while still allowing fast “current state” reads because current state can be stored on the main entity (e.g., submission_instance.current_state) and derived from the most recent history row. 

SQL DDL examples (developer-ready)
[ASSUMPTION] UUID primary keys, UTC timestamps, and JSONB snapshot columns for old/new values.

sql
Copy
-- Core enums (can be lookup tables if preferred)
CREATE TYPE rrlms_role AS ENUM (
  'ADMIN', 'ANALYST', 'MANAGER', 'BUSINESS_OWNER', 'COMPLIANCE', 'AUDIT_READONLY'
);

CREATE TYPE report_frequency AS ENUM ('MONTHLY','QUARTERLY','ANNUAL','AD_HOC');

CREATE TYPE workflow_state AS ENUM (
  'ANALYST_PRODUCTION',
  'REGULATORY_REVIEW',
  'BUSINESS_OWNER_REVIEW',
  'PLAN_APPROVAL',
  'SUBMITTED_TO_STATE',
  'CLOSED'
);

CREATE TYPE audit_entity AS ENUM (
  'REPORT_DEFINITION','SUBMISSION_INSTANCE','TASK','DECISION','SUBMISSION_EVENT','ARTIFACT_LINK','CONFIG'
);

CREATE TYPE audit_action AS ENUM (
  'CREATE','UPDATE','RETIRE','TRANSITION','APPROVE','REJECT','ATTEST',
  'OVERRIDE','ATTACH','DETACH','REPLACE','EXPORT','AUTHZ_DENY'
);

-- Report definition
CREATE TABLE report_definition (
  report_definition_id UUID PRIMARY KEY,
  internal_report_id TEXT NOT NULL UNIQUE,
  state_report_id TEXT NULL,
  name TEXT NOT NULL,
  description TEXT NULL,
  report_type TEXT NOT NULL,                           -- STANDARD / AD_HOC [ASSUMPTION]
  lob TEXT NOT NULL,
  parent_lob TEXT NULL,
  market_state TEXT NOT NULL,
  frequency report_frequency NOT NULL,
  year_type TEXT NULL,                                 -- CALENDAR / FISCAL [ASSUMPTION]
  assigned_analyst_user_id TEXT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE',               -- ACTIVE / RETIRED [ASSUMPTION]
  created_at_utc TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by_user_id TEXT NOT NULL,
  updated_at_utc TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by_user_id TEXT NOT NULL
);

-- Owners/SMEs (many-to-many)
CREATE TABLE report_party (
  report_definition_id UUID NOT NULL REFERENCES report_definition(report_definition_id),
  user_id TEXT NOT NULL,
  party_type TEXT NOT NULL,                            -- BUSINESS_OWNER / SME [ASSUMPTION]
  PRIMARY KEY (report_definition_id, user_id, party_type)
);

-- Submission instance
CREATE TABLE submission_instance (
  submission_instance_id UUID PRIMARY KEY,
  report_definition_id UUID NOT NULL REFERENCES report_definition(report_definition_id),
  period_start_date DATE NOT NULL,
  period_end_date DATE NOT NULL,
  internal_data_ready_date DATE NULL,
  internal_delivery_date DATE NULL,                    -- IDD
  due_to_plan_date DATE NULL,
  due_to_state_date DATE NOT NULL,
  current_state workflow_state NOT NULL DEFAULT 'ANALYST_PRODUCTION',
  created_at_utc TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by_user_id TEXT NOT NULL,
  UNIQUE (report_definition_id, period_start_date, period_end_date)
);

-- State transition history (append-only)
CREATE TABLE submission_state_transition (
  submission_state_transition_id UUID PRIMARY KEY,
  submission_instance_id UUID NOT NULL REFERENCES submission_instance(submission_instance_id),
  from_state workflow_state NULL,
  to_state workflow_state NOT NULL,
  actor_user_id TEXT NOT NULL,
  actor_role rrlms_role NOT NULL,
  occurred_at_utc TIMESTAMPTZ NOT NULL DEFAULT now(),
  reason_code TEXT NULL,
  comments TEXT NULL
);

-- Decision records (append-only)
CREATE TABLE submission_decision (
  submission_decision_id UUID PRIMARY KEY,
  submission_instance_id UUID NOT NULL REFERENCES submission_instance(submission_instance_id),
  stage workflow_state NOT NULL,
  outcome TEXT NOT NULL,                               -- PASS / FAIL [ASSUMPTION]
  reason_code TEXT NULL,
  notes TEXT NULL,
  actor_user_id TEXT NOT NULL,
  actor_role rrlms_role NOT NULL,
  occurred_at_utc TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Artifact link records
CREATE TABLE artifact_link (
  artifact_link_id UUID PRIMARY KEY,
  entity_type audit_entity NOT NULL,
  entity_id UUID NOT NULL,
  url TEXT NOT NULL,
  document_type TEXT NULL,
  document_version TEXT NULL,
  owner TEXT NULL,
  created_at_utc TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by_user_id TEXT NOT NULL
);

-- Append-only universal audit log
CREATE TABLE audit_event (
  audit_event_id UUID PRIMARY KEY,
  entity_type audit_entity NOT NULL,
  entity_id UUID NOT NULL,
  action audit_action NOT NULL,
  old_value JSONB NULL,
  new_value JSONB NULL,
  actor_user_id TEXT NOT NULL,
  actor_role rrlms_role NOT NULL,
  occurred_at_utc TIMESTAMPTZ NOT NULL DEFAULT now(),
  channel TEXT NOT NULL,                               -- UI / API / JOB [ASSUMPTION]
  reason_code TEXT NULL,
  comments TEXT NULL,
  traceparent TEXT NULL                                -- W3C Trace Context [ASSUMPTION]
);

REVOKE UPDATE, DELETE ON audit_event FROM PUBLIC;
Optional DB-enforced row-level security example
PostgreSQL row security policies define USING expressions for row visibility and can constrain modifications via WITH CHECK. 

sql
Copy
ALTER TABLE submission_instance ENABLE ROW LEVEL SECURITY;

-- Example: Analysts can only see submissions assigned to them (simplified)
CREATE POLICY analyst_submission_visibility
ON submission_instance
FOR SELECT
TO PUBLIC
USING (
  current_setting('app.role', true) = 'ANALYST'
  AND current_setting('app.user_id', true) = created_by_user_id
);
API design, UI wireframe specs, and delivery checklists
Component architecture diagram (mermaid)
The Needs Analysis explicitly calls for separation between UI/API/workflow/data/reporting layers. 

HTTPS JSON

UI Layer\nRole-based screens

API Layer\nAuthN/AuthZ + Domain Services

Workflow Engine\nState machine + task generation + escalation

Relational Data Layer\nNormalized schema + append-only audit

Reporting Layer\nRead-optimized queries + exports

Integrations\nEmail + Calendar + SharePoint links

Observability\nLogs/Metrics/Tracing



Show code
API design (endpoints per module)
Design rules (shared)
Every endpoint enforces server-side authorization (SEC-1). 
Every relevant action emits an audit_event record (DA-1). 
Errors standardized using Problem Details for HTTP APIs (RFC 9457). 
Retry safety: where a command can be repeated, follow idempotency principles; HTTP defines idempotent methods and why retrying is safe for them. 
Correlation IDs: accept/propagate W3C traceparent header for observability. 
Report Master Data endpoints
GET /api/v1/reports?marketState=&lob=&status=
RBAC: all roles read. 
POST /api/v1/reports
RBAC: Admin only. 
GET /api/v1/reports/{reportId}
PUT /api/v1/reports/{reportId}
RBAC: Admin only. 
POST /api/v1/reports/{reportId}/retire
RBAC: Admin only; retire-not-delete. 
Request schema example: POST /reports

json
Copy
{
  "name": "Monthly Medicaid Enrollment",
  "stateReportId": "MN-0001",
  "marketState": "MN",
  "lob": "Medicaid",
  "parentLob": "Public Programs",
  "reportType": "STANDARD",
  "frequency": "MONTHLY",
  "yearType": "CALENDAR",
  "assignedAnalystUserId": "analyst-1",
  "owners": [{"userId":"bo-17","partyType":"BUSINESS_OWNER"}],
  "smes": [{"userId":"sme-2","partyType":"SME"}],
  "approvalRequirements": {"requiresPlanApproval": true},
  "slaDefinitionId": "uuid-123",
  "artifactLinks": [{"url":"https://sharepoint/...","documentType":"BRD","documentVersion":"1.2"}]
}
Scheduling endpoints
POST /api/v1/submissions/generate
Body: start/end date and optional report IDs; returns created + existing instances.
RBAC: Admin. 
Idempotency: optional Idempotency-Key header [ASSUMPTION] grounded in retry safety rationale for idempotent operations. 
GET /api/v1/submissions?dueBefore=&state=&lob=&marketState=&assignee=
POST /api/v1/submissions/{submissionId}/override-dates
Requires reason code/comment. 
Workflow/Tasks endpoints
GET /api/v1/submissions/{submissionId} (includes current state + key dates + tasks summary)
GET /api/v1/submissions/{submissionId}/timeline (transitions + decisions + events + artifact actions)
GET /api/v1/submissions/{submissionId}/allowed-transitions
POST /api/v1/submissions/{submissionId}/transition
RBAC + separation-of-duties enforced. 
GET /api/v1/tasks?status=OPEN&assignee=
POST /api/v1/tasks/{taskId}/complete
Approvals endpoints
POST /api/v1/submissions/{submissionId}/decisions (approve/reject/attest)
Reject requires reason code. 
Submission tracking endpoints
POST /api/v1/submissions/{submissionId}/events/submitted
POST /api/v1/submissions/{submissionId}/events/extension-requested
POST /api/v1/submissions/{submissionId}/events/extension-decided
POST /api/v1/submissions/{submissionId}/events/resubmitted
POST /api/v1/submissions/{submissionId}/events/fine-assessed (role restricted) 
Documents/Artifacts endpoints
POST /api/v1/artifacts (attach link with metadata)
GET /api/v1/artifacts?entityType=&entityId=
POST /api/v1/artifacts/{artifactId}/replace (creates new event/history entry) 
Reporting endpoints
GET /api/v1/reports/operational?from=&to=&filters...
GET /api/v1/reports/compliance?from=&to=&filters...
GET /api/v1/reports/export?type=CSV|XLSX|PDF&report= 
Audit endpoints
GET /api/v1/audit-events?entityType=&entityId=&from=&to=&actor=
GET /api/v1/audit-events/export?... 
Error handling standard (Problem Details)
RFC 9457 defines machine-readable “problem detail” formats so APIs don’t reinvent error schemas. 

Example 400 response:

json
Copy
{
  "type": "https://rrlms/errors/validation",
  "title": "Validation failed",
  "status": 400,
  "detail": "marketState is required",
  "instance": "/api/v1/reports",
  "errors": [
    {"pointer": "#/marketState", "detail": "required"}
  ]
}
Workflow state machine diagram (mermaid)
Baseline workflow states are explicitly listed in the Needs Analysis. 

submit_for_review

pass_review

reject_to_rework

pass_owner_review [requires_plan_approval]

pass_owner_review [no_plan_approval]

reject_to_rework

attest_pass

attest_reject

close

ANALYST_PRODUCTION

REGULATORY_REVIEW

BUSINESS_OWNER_REVIEW

PLAN_APPROVAL

SUBMITTED_TO_STATE

CLOSED



Show code
UI wireframe descriptions for missing screens (matching current look-and-feel)
The existing UI uses:

top bar with brand title and role selector,
left side nav,
content panels, grid layouts, and green gradient buttons.
Dashboard (new)
Panels (2-column grid like Report Catalog): 
“Upcoming Due to State” (next 30 days)
“Overdue Submissions”
“My Tasks” (by role/assignee)
“Bottlenecks” (count by current workflow state)
Each row links to Submission Detail.
Submission Detail (new, core screen)
Header panel: Report name, market/state, LOB, reporting period, current state badge, key dates (Data Ready, IDD, Due to Plan, Due to State). 
Main content in tabs:
Timeline: transitions + decisions + events + artifact actions (append-only) 
Tasks: open/complete tasks, assignees, due dates, escalation indicator 
Approvals: approve/reject with reason codes, history list 
Artifacts: SharePoint links, metadata, add/replace history 
Audit Export: export audit trail (CSV/XLSX) 
Admin (new)
Workflow definitions editor (states/transitions/task templates) 
Due date rule configuration and holiday calendar management 
Code lists (rejection reasons, override reasons) 
Audit Explorer (new)
Search panel: entity type, entity id, actor, date range
Results table + export
Sample UX flows (requested)
Flow: Generate Instances
User opens Submission Queue and selects Start/End then clicks Generate. 
UI calls POST /submissions/generate with traceparent header. 
API returns created + existing instances; UI refreshes queue table. 
Audit records generation. 
Flow: Workflow Transition
User opens Submission Detail and views tasks/allowed transitions. 
UI shows transition button(s) appropriate to role; user triggers transition. 
API enforces RBAC, writes transition history and audit event, generates next tasks. 
UI updates timeline and task list.
Flow: Reject with reason code
Reviewer selects Reject; must select reason code + optional note. 
API writes decision record; workflow returns to prior state while preserving prior history. 
Figma-importable wireframe spec (JSON)
This is a structured spec intended for a “JSON-to-Figma” import workflow via a plugin or internal script. It encodes tokens, components, and frames consistent with the existing UI tokens and layout patterns.

json
Copy
{
  "version": "1.0",
  "name": "RRLMS Wireframes",
  "tokens": {
    "colors": {
      "bg": "#f4f7f5",
      "surface": "#ffffff",
      "surface2": "#edf4ef",
      "line": "#d6e2d8",
      "text": "#17311f",
      "muted": "#577264",
      "brand": "#0f7a44",
      "brandStrong": "#07572f",
      "accent": "#2c9f5f",
      "danger": "#9a2f2f"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "bodyFont": "IBM Plex Sans"
    },
    "radius": {
      "control": 8,
      "panel": 13
    },
    "layout": {
      "sideNavWidth": 240,
      "pagePadding": 20,
      "gridGap": 16
    }
  },
  "components": [
    {"name": "TopBar", "type": "container", "props": {"height": 72, "gradient": ["#0d1f14", "#0f3f22"]}},
    {"name": "SideNav", "type": "container", "props": {"width": 240}},
    {"name": "Panel", "type": "container", "props": {"borderColor": "line", "radius": "panel"}},
    {"name": "PrimaryButton", "type": "control", "props": {"gradient": ["brand", "accent"], "radius": "control"}},
    {"name": "Table", "type": "data", "props": {"headerBg": "#eff8f2"}}
  ],
  "frames": [
    {
      "name": "Dashboard",
      "size": {"w": 1440, "h": 900},
      "layout": "topbar+sidenav+content",
      "content": [
        {"component": "Panel", "name": "UpcomingDueToState"},
        {"component": "Panel", "name": "OverdueSubmissions"},
        {"component": "Panel", "name": "MyTasks"},
        {"component": "Panel", "name": "WorkflowBottlenecks"}
      ]
    },
    {
      "name": "Report Catalog",
      "size": {"w": 1440, "h": 900},
      "layout": "topbar+sidenav+2colPanels",
      "content": [
        {"component": "Panel", "name": "CreateReportDefinitionForm"},
        {"component": "Panel", "name": "ExistingDefinitionsTable"}
      ]
    },
    {
      "name": "Submission Queue",
      "size": {"w": 1440, "h": 900},
      "layout": "topbar+sidenav+stackPanels",
      "content": [
        {"component": "Panel", "name": "GenerateInstances"},
        {"component": "Panel", "name": "QueueTable"}
      ]
    },
    {
      "name": "Submission Detail",
      "size": {"w": 1440, "h": 1100},
      "layout": "topbar+sidenav+detail",
      "content": [
        {"component": "Panel", "name": "HeaderSummary"},
        {"component": "Panel", "name": "TabsTimelineTasksApprovalsArtifactsAudit"}
      ]
    },
    {
      "name": "Admin Config",
      "size": {"w": 1440, "h": 1100},
      "layout": "topbar+sidenav+tabs",
      "content": [
        {"component": "Panel", "name": "WorkflowConfig"},
        {"component": "Panel", "name": "DueDateRules"},
        {"component": "Panel", "name": "HolidayCalendar"},
        {"component": "Panel", "name": "CodeLists"}
      ]
    },
    {
      "name": "Audit Explorer",
      "size": {"w": 1440, "h": 1000},
      "layout": "topbar+sidenav+stackPanels",
      "content": [
        {"component": "Panel", "name": "AuditFilters"},
        {"component": "Panel", "name": "AuditResultsTable"}
      ]
    }
  ]
}
Migration checklist to resolve “Failed to fetch” and wire UI to backend
The UI currently displays “TypeError: Failed to fetch” on both pages, so the first integration deliverable is end-to-end connectivity.

Connectivity and environment

 Add a single API base URL configuration in UI (env + runtime default).
 Add backend /health endpoint and confirm reachable from browser. 
 Configure CORS correctly, or configure a dev proxy (preferred for dev).
 Standardize error display to show Problem Details payloads. 
API client

 Implement fetchJson() wrapper (base URL, headers, retries where safe). 
 Propagate traceparent on requests for correlation. 
First endpoints to deliver (to unlock the screens you already have)

 GET /reports + POST /reports (Report Catalog)
 GET /submissions + POST /submissions/generate (Submission Queue)
CI/CD, observability, and security checklists
CI/CD and secure SDLC

 CI runs unit tests + lint + type checks for UI and API
 Migration tests run against ephemeral DB
 Dependency and artifact integrity checks aligned to SSDF guidance. 
 Gradually adopt SLSA controls for provenance and tamper resistance. 
Observability

 Health checks + uptime monitoring 
 Correlation IDs for troubleshooting; Trace Context headers standardize propagation.
 Metrics for schedule generation, notification deliveries, workflow transitions (explicitly required). 
Security

 SSO with enterprise IdP; OIDC enables identity verification and claims-based user info. 
 Server-side authorization enforced on every action. 
 Row-level security implemented and tested; Postgres policies provide a standard mechanism. 
 Security event logging (auth, permission denials, admin changes) required by Needs Analysis; OWASP recommends logging auth and authorization failures and protecting logs.
 Implement log management practices consistent with NIST SP 800-92 for enterprise log management readiness. 