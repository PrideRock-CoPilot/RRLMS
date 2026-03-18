
RRLMS Implementation-Ready Plan Derived From the ARD and Current Repo
Executive summary and assumptions
Executive summary
The Application Requirements Document (ARD) defines RRLMS as a centralized, enterprise-grade web application for managing the full lifecycle of regulatory report submissions—covering a governed report catalog, system-generated submission instances with business-day/holiday logic, configurable workflow with tasks and escalations, review/approval history with rejection codes, submission/extension/resubmission events, SharePoint-linked artifacts with version history and masking, operational/compliance reporting with filters and exports, and immutable auditability with RBAC and SSO. 

The ARD is also explicit about what is excluded: RRLMS must not automate state portal submissions and must stay independent of report generation and data systems. 

Your repo (RegReport) is a real MVP, not just screenshots:

Backend: FastAPI + SQLAlchemy + Alembic, relational schema with append-only event tables, idempotency, and basic RBAC enforcement. 
Frontend: React + TypeScript + Vite with the key pages already present (Report Catalog, Submission Queue, Submission Detail, Analytics, Audit Log, Admin). 
Design system tokens exist (colors, fonts, layout patterns), enabling consistent wireframes and Figma frame definitions. 
However, a “full RRLMS” (excluding portal submissions) still requires production-grade missing pieces that are either incomplete or implemented in a “demo/MVP” form:

Workflow configurability is not real yet: runtime transitions are hard-coded in backend and UI instead of being driven by database-configured transitions and bindings. 
Email routing / reminders / digests / notification center are not implemented end-to-end; the system logs basic notification events and has rule CRUD, but does not perform recipient resolution, templating, delivery, or user inbox UX at ARD depth. 
Reporting filters + row-level security (RLS) in reporting are not implemented; analytics queries are global and do not apply submission scoping rules. 
SSO/OIDC is not implemented; current auth is a local dev token and local JWT verification, which the ADR flags as a non-production stub that must be replaced by enterprise IdP integration. 
Audit export content does not include old/new snapshots by default even though the ARD requires old/new values as a minimum audit content element. 
The “Failed to fetch” issue is primarily an environment/connectivity wiring problem (API base URL, CORS, health endpoint reachability, dev-token vs OIDC mode). The frontend actively probes candidate bases and fails hard if health checks don’t pass. 
This report converts the ARD + current repo into:

a requirements-to-status gap map
a prioritized backlog (P0/P1/P2) with acceptance criteria, dependencies, and test cases
a 6-sprint implementation roadmap
concrete data model and audit/event strategy (with SQL DDL additions aligned to the existing schema)
API design and error contract approach based on RFC 9457
CI/CD + observability + security readiness checklist with SSDF/SLSA guidance
UI wireframe specs + Figma-importable JSON for missing screens and requested Report Catalog improvements
Assumptions
[ASSUMPTION] The ARD referenced is RRLMS_Application_Needs_Analysis.docx (it contains FR-1…FR-7, audit/security/integration/NFR sections). 
[ASSUMPTION] Target DB for non-local environments is PostgreSQL; SQLite is used for local dev/tests (per ADR). 
[ASSUMPTION] SSO will be implemented using OpenID Connect; the OIDC Core spec describes ID Tokens and required claims such as iss, sub, and aud, and that ID Tokens must be signed. 
[ASSUMPTION] Standardize API errors to RFC 9457 Problem Details (application/problem+json) for a consistent UI/automation contract. 
[ASSUMPTION] Correlation should evolve to W3C Trace Context headers (traceparent, tracestate) to support distributed tracing across UI/API/jobs; W3C defines these headers and propagation expectations. 
[ASSUMPTION] Secure SDLC hardening will follow National Institute of Standards and Technology SSDF guidance and supply-chain integrity will target SLSA controls. 
[ASSUMPTION] “Report formats” and “submission-format tracking” are additions requested by you (not explicitly required by the ARD); they will be treated as configurable metadata enhancements unless you later designate them as compliance requirements. 
Gap analysis mapped to ARD requirements
ARD requirement to repo/UI/Figma status map
ARD area	Expected	Current status
FR-1 Report Master Data	Full catalog + retire + required fields + history	Backend strong; UI partial
FR-2 Scheduling	Period generation + business-day/holiday + override + audit	Backend strong; UI basic
FR-3 Workflow/Tasks	Configurable workflow + task gen + escalations	Partial (config tables exist; runtime hard-coded)
FR-4 Review/Approval	Decision history + rejection codes + multi-owner	Partial (UI hard-coded fail code; multi-owner not fully modeled)
FR-5 Submission tracking	Submit/extension/resubmission/sanctions	Backend present; UX basic
FR-6 Artifacts	Links + metadata + version history + masking	Backend present; UX partial
FR-7 Reporting	Ops+compliance reporting; filters; exports; RLS	Partial (exports exist; filters/RLS missing in analytics)
Audit & retention	Immutable history; export by window; configurable retention	Partial (events exist; export missing snapshots; retention config not applied)
Security	RBAC + SSO + SoD + RLS + security logs	Partial (RBAC some; SSO missing; reporting RLS missing; security logs incomplete)
Integrations	Email/reminders/digests/calendar/SharePoint links	Partial (SharePoint validation exists; email/calendar are stubs)
NFRs	Health, correlation IDs, metrics, performance	Partial (health + correlation IDs exist; metrics missing)
Figma assets	Use existing components/tokens	No .fig assets found; repo tokens exist (use for wireframes)

Key evidence and examples:

ARD requires workflow configurability and escalations. 
Backend transitions are currently hard-coded via a transition_map. 
UI transition buttons are currently hard-coded per state. 
ARD requires reminders/digests/calendar events and notification logging. 
Repo has notification rules and events but recipients are stored as plain strings and runtime creates queued events using role names as “recipient,” indicating missing routing. 
ARD requires reporting filters + row-level security. 
Analytics currently queries total counts without scoping. 
Submission scoping exists in policy service but is not applied in analytics. 
Prioritized backlog and required field comparisons
Current vs required fields
Report Definition fields (FR-1.1)

Field	ARD	Current implementation
Internal Report ID	Required	Implemented (RPT-######) 
State Report ID	Required	Implemented 
Type + Frequency + Year type	Required	Implemented (enum) 
Owners + SMEs	Required	Partial (owner types exist; UI limited) 
Approval requirements	Required	Implemented core; UX partial 
SLA definitions	Required	Implemented (SlaProfile); UI free-text
Artifact links (BRD/RMP/templates)	Required	Partial (submission/task artifacts exist; report-level missing) 

Submission key dates (FR-2.1)

Key date	ARD	Current implementation
Internal Data Ready	Required	Implemented and computed 
IDD	Required	Implemented and computed 
Due to Plan / Due to State	Required	Implemented and computed 
Period start/end	Required	Implemented 

Prioritized feature table
Feature	Priority
Config-driven workflow transitions + binding	P0
Email routing + templates + dispatcher + notification center	P0
Reporting filters + apply RLS to analytics/exports	P0
Replace dev-token auth with OIDC validation	P0
Audit export snapshots option	P0
Retention policy by entity type + archive job using policy	P1
Report Catalog improvements (restore, saved queries, clickable actions)	P1
[ASSUMPTION] report formats + submission-format tracking	P2

Enhanced feature backlog by module
Effort scale: S (3–5 pts), M (8 pts), L (13 pts), XL (21 pts).

Report Master Data
RMD-1 Report Catalog UX upgrades

Description: Add clickable row actions, “open submissions for report,” show audit metadata (created/updated), and reduce reliance on the separate select dropdown for “Definitions and Versioning.” 
Acceptance criteria:
Each report row has actions: View detail, Open submissions (filtered), View versions.
Show created_at/created_by/updated_at/updated_by and active/inactive indicator.
Priority: P1
Effort: 8 pts (M)
Dependencies: API additions for report detail metadata (if not already returned)
Test cases:
Clicking “Open submissions” navigates to /submissions?report_definition_id=... and list filters apply. 
Version list renders the latest version as default. 
RMD-2 Multi-owner and SME management

Description: Implement full owner set editing (Primary, SME, Backup) and remove single “Owner Principal” limitation. 
Acceptance criteria:
UI supports adding multiple owners with owner_type.
Validation prevents empty owner sets for reports that require approvals (policy).
Priority: P0
Effort: 13 pts (L)
Dependencies: Admin/code list for owner types (or enum), Audit logging
Test cases:
Attempt to save report with duplicate owner principal + type → rejected.
Owner list changes generate a new report version and audit event. 
RMD-3 Report-level artifacts

Description: Add report-definition level artifacts (BRD/RMP/template refs) distinct from submission/task artifacts. 
Acceptance criteria:
Attach/share report-level links with metadata and event history.
SharePoint domain policy enforced. 
Priority: P1
Effort: 8 pts (M)
Dependencies: New tables + simple UI
Test cases:
Add report artifact with disallowed domain → 400. 
Replace artifact creates add/replace event history (append-only). 
Submission Scheduling
SCH-1 Scheduling rule editor (UI)

Description: Expose due offsets, business-day adjustment mode, and holiday calendar selection in the report definition UI (not hidden defaults). Scheduler already supports this logic. 
Acceptance criteria:
UI updates schedule rule fields and regenerations pick them up.
Priority: P0
Effort: 8 pts (M)
Dependencies: RMD-1 (catalog UX), Audit logging
Test cases:
Change due_to_state_offset_days and regenerate → due date changes; audit records old/new. 
Set holiday calendar then regenerate → date adjusts to business day. 
SCH-2 Instance generation “by report”

Description: Enhance submission generation so admins can run generation for selected reports, not only “all active.” Current generate_submissions() iterates active reports. 
Acceptance criteria:
Generate endpoint supports optional report_definition_ids[] list.
Priority: P1
Effort: 13 pts (L)
Dependencies: API schema update, UI controls
Test cases:
Generate for subset returns created/existing counts and IDs.
Repeat generation with same window is idempotent (no duplicates). 
SCH-3 Scheduled runs

Description: Add background job runs for rolling generation and for reminders/escalations (ties into integrations). ARD requires reminders and escalation behavior. 
Acceptance criteria:
JobRun entries written; failures tracked; correlation IDs recorded.
Priority: P1
Effort: 13 pts (L)
Dependencies: INT-2 dispatcher and NFR instrumentation
Test cases:
Job writes JobRun STARTED → COMPLETED.
Failure writes JobRun FAILED with details_json. 
Workflow/Tasks
WFT-1 Runtime transitions driven by DB configuration

Description: Replace hard-coded transition_map with DB-configured transitions (workflow_template/workflow_transition + binding rules) to satisfy ARD configurability requirement. 
Acceptance criteria:
Admin-configured transitions determine allowed actions and target states.
UI renders actions based on API “allowed transitions,” not local switch statement.
Priority: P0
Effort: 21 pts (XL)
Dependencies: ADM-1 workflow config UX, SEC-2 authorization checks
Test cases:
Add transition via /workflow-config/transitions then verify allowed action appears in UI. 
Attempt invalid action returns 400 Problem Details (post-migration). 
WFT-2 Escalation evaluation engine

Description: Implement a scheduled evaluation engine that creates notifications for overdue tasks/missed milestones. Current code only queues an escalation email event when a new task is created already overdue. 
Acceptance criteria:
Escalation rules evaluated daily/hourly; dedupe and repeat cadence supported.
Priority: P0
Effort: 21 pts (XL)
Dependencies: INT-1 routing + templates, INT-2 dispatcher
Test cases:
Task becomes overdue → escalation event created, recipient resolved, delivered.
Re-run job within repeat window does not duplicate notifications.
WFT-3 Task assignment pools beyond “assignee string”

Description: Implement queue/pool assignment (role scope routing) and escalation routing by LOB/state (reusing PrincipalRoleScope). 
Acceptance criteria:
“Assigned to role pool” supported; managers can reassign from pool.
Priority: P1
Effort: 13 pts (L)
Dependencies: SEC-3 role scopes and RLS, ADM-2 role scope UI completion
Test cases:
Task created in Regulatory Review routes to MANAGER pool for that LOB/state.
User without scope cannot see the task in queue. 
Review/Approval & Email Routing
APR-1 Reason code selection driven by configured code list

Description: Replace hard-coded “DATA_QUALITY” rejection code in UI with a dropdown sourced from the report’s approval rule rejection set. 
Acceptance criteria:
FAIL requires selecting an allowed code; PASS does not.
Priority: P0
Effort: 8 pts (M)
Dependencies: RMD-2 owners/approval payload completeness, ADM-2 code list governance
Test cases:
FAIL without code → 400 Problem Details. 
FAIL with non-allowed code → 400.
APR-2 Multi-approver (multi business owner) support

Description: Implement “multiple business owners per submission” approval tracking. Current models record review decision events but do not model multi-owner requirements per submission. 
Acceptance criteria:
Enforce “all-of” or “quorum” approval rule options by report.
Priority: P1
Effort: 13 pts (L)
Dependencies: RMD-2, new approval rule schema extension
Test cases:
Two required owners; only one approves → submission cannot advance.
APR-3 Email routing rules (dynamic recipient resolution)

Description: Replace recipients_json: list[str] (static list) with a routing selector model that can resolve recipients by role scope, report owners, assigned analyst, or explicit addresses. Current NotificationRule is too limited. 
Acceptance criteria:
Routing supports: OWNERS, ASSIGNED_ANALYST, ROLE_SCOPE, EXPLICIT.
Routing resolution logged for audit/troubleshooting. 
Priority: P0
Effort: 21 pts (XL)
Dependencies: SEC-1 OIDC (email claim), SEC-3 scopes, AUD-2 security logs
Test cases:
Trigger approval requested → routes to owners and logs resolution.
Role scope change affects routing next run.
APR-4 Email templates and versioning

Description: Add notification_template with versions so templates are managed and auditable, instead of assuming a template_code exists. NotificationEvent uses template_code but no template store exists today. 
Acceptance criteria:
Template versions; publish flow; rollback possible.
Priority: P0
Effort: 13 pts (L)
Dependencies: INT-2 dispatcher, Admin UI
Test cases:
Template publishes; subsequent notifications use latest active version.
Submission Tracking
SUB-1 Dedicated forms for submit / extension / resubmission / sanction actions

Description: Replace one “Lifecycle Actions” rail with structured modals/forms and validation based on action type. Actions are currently recorded as events with JSON payloads. 
Acceptance criteria:
Required fields enforced per action.
Events clearly visible with consistent fields.
Priority: P1
Effort: 13 pts (L)
Dependencies: AUD-1 export quality, DOC-2 artifacts UI updates
Test cases:
Extension request requires days requested and reason code.
Sanction requires amount and status; field visibility by role. 
SUB-2 [ASSUMPTION] submission-format tracking

Description: Track “submission format” (e.g., XLSX/PDF/portal upload/manual email) per submission event for operational reporting.
Acceptance criteria:
Stored field on SubmissionActionEvent.payload_json or normalized table.
Priority: P2
Effort: 8 pts (M)
Dependencies: REP-2 reporting filters, DOC artifacts
Test cases:
Submit action captures submission_format.
Report filters by format show correct counts.
Documents/Artifacts
DOC-1 Artifact history + masking UI

Description: Implement UI for artifact event history (add/replace/remove) and masking policy management; backend already supports masking. 
Acceptance criteria:
Show history list; only authorized roles can mask/unmask.
Priority: P1
Effort: 8 pts (M)
Dependencies: SEC-2, AUD-1 snapshots export optional
Test cases:
Masked artifact shows masked display for unauthorized roles. 
Reporting/Analytics
REP-1 Implement filterable reporting and apply submission scope

Description: Add filters (state, LOB, report type, owner, time window) and apply submission scope to analytics and exports, per ARD. Current analytics has no scoping. 
Acceptance criteria:
Analytics endpoints accept filters and respect RLS (app-level scope at minimum).
Priority: P0
Effort: 13 pts (L)
Dependencies: SEC-3 scopes coverage, API schemas, UI filters
Test cases:
Analyst sees only assigned submissions in metrics.
Filtering by market_state reduces counts.
REP-2 Sanctions/fines reporting

Description: Deliver compliance reporting for sanctions/fines history and aging. ARD requires sanctions/fines reporting. 
Acceptance criteria:
Dedicated view; visibility restricted by role. 
Priority: P1
Effort: 13 pts (L)
Dependencies: SUB-1 action form standardization, SEC-2
Test cases:
Analyst cannot see sanction amounts; compliance can.
Audit
AUD-1 Extend audit export to include old/new snapshots

Description: Add include_snapshots=true option to audit export to include old_value_json and new_value_json. ARD requires old/new as minimum audit content, but export currently excludes them. 
Acceptance criteria:
Exports include old/new when requested; maximum row count enforced.
Priority: P0
Effort: 8 pts (M)
Dependencies: API contract changes, UI export controls
Test cases:
Export with snapshots contains schedule recalculation old/new. 
Export with snapshots access restricted to ADMIN/AUDIT_READONLY. 
AUD-2 Security event logging

Description: Log auth failures, authorization denials, and admin config changes as security events. ARD requires security event logging. 
Acceptance criteria:
401/403 produce security event records; sensitive values excluded.
Priority: P0
Effort: 13 pts (L)
Dependencies: SEC-1 OIDC, NFR-2 log mgmt practices
Test cases:
Permission denial creates event and correlation ID is recorded. 
Security/RBAC
SEC-1 Implement OIDC validation and disable dev-token in non-local

Description: Replace local JWT secret validation and /auth/dev-token with OIDC validation (issuer JWKS, audience, exp). Dev-token remains local-only. 
Acceptance criteria:
Production mode validates IdP tokens; dev-token disabled by config.
Priority: P0
Effort: 21 pts (XL)
Dependencies: Enterprise IdP values (issuer, audience), UI login flow
Test cases:
Token with wrong iss rejected; correct accepted. 
SEC-2 Enforce server-side authZ on every action

Description: Confirm and close any endpoints relying on UI-only checks; ARD requires server-side enforcement for every UI and API action. 
Acceptance criteria:
All modifying endpoints require strict bearer and role checks; audit role is read-only. 
Priority: P0
Effort: 13 pts (L)
Dependencies: SEC-1 OIDC, AUD-2 security logging
Test cases:
AUDIT_READONLY cannot write; gets 403. 
SEC-3 Extend scope enforcement to analytics, exports, and artifacts

Description: Apply apply_submission_scope to analytics and any submission-derived exports. Currently only submissions list/detail uses scope. 
Acceptance criteria:
Scope filters applied consistently.
Priority: P0
Effort: 13 pts (L)
Dependencies: REP-1
Test cases:
Analyst cannot export audits for submissions outside scope.
Integrations (email/calendar/SharePoint)
INT-1 Notification dispatcher and delivery attempts

Description: Implement background dispatcher for queued NotificationEvents; record delivery attempts and status transitions. Current NotificationEvent has only status; integrations/health reports “local sink” placeholders. 
Acceptance criteria:
EMAIL/IN_APP/CALENDAR channels supported at least in local sink mode (then real provider).
Delivery attempts logged with timestamps and error details.
Priority: P0
Effort: 21 pts (XL)
Dependencies: APR-3 routing, APR-4 templates, NFR-1 metrics
Test cases:
Dispatcher sends email via adapter; marks NotificationEvent SENT.
Failure writes attempt record and retries.
INT-2 Reminder/digest engine

Description: Implement T-30/T-14/T-7/T-1 reminders and daily/weekly digests per role. 
Acceptance criteria:
Configurable schedules; “do not spam” constraints.
Priority: P0
Effort: 21 pts (XL)
Dependencies: SEC-3 scopes, INT-1 dispatcher
Test cases:
Due date approaching triggers reminder once per configured window.
INT-3 Calendar events output

Description: Optional calendar events for key milestones. Simplest: ICS generation attachment or stored URL. 
Acceptance criteria:
Enabled per SLA profile or rule.
Priority: P2
Effort: 8 pts (M)
Dependencies: INT-1 dispatcher, SCH-3 job runs
Test cases:
Calendar event generated for due-to-state.
Admin/Config
ADM-1 Workflow designer UI

Description: Build admin UI to create/manage workflow templates, states, transitions, task templates, escalation rules, bindings. Backend has config endpoints for transitions/task templates/escalations/bindings but not full “template/state designer.” 
Acceptance criteria:
Admin can define and activate a workflow without code changes.
Priority: P0
Effort: 21 pts (XL)
Dependencies: WFT-1 runtime transition resolution
Test cases:
Create template and binding; generated submissions use that workflow.
ADM-2 Code list management

Description: Manage rejection reason codes and override reasons as admin-defined lists; ARD requires rejection reasons as code lists. 
Acceptance criteria:
Add/retire codes; enforce in review/override endpoints.
Priority: P0
Effort: 13 pts (L)
Dependencies: APR-1, SCH overrides, AUD
Test cases:
Inactive code cannot be used.
ADM-3 Retention policy by entity type

Description: Replace current archive cutoff using settings default with entity-type-configured retention policies (table exists but is not used in archive endpoint). 
Acceptance criteria:
Archive job reads RetentionPolicy records.
Priority: P1
Effort: 13 pts (L)
Dependencies: AUD-1 export maturity
Test cases:
Different retain_years apply per entity type.
NFRs
NFR-1 Metrics for schedule generation, notifications, transitions

Description: Add metrics and monitoring; ARD requires metrics for schedule generation, notification deliveries, workflow transitions. 
Acceptance criteria:
Metrics emitted from generator jobs and dispatcher.
Priority: P0
Effort: 13 pts (L)
Dependencies: SCH-3, INT-1, WFT-2
Test cases:
Transition increments workflow_transition_count.
Notification delivery increments notification_delivery_count.
NFR-2 Logging program alignment

Description: Implement log retention/handling aligned with guidance for security log management and security event logging. 
Acceptance criteria:
Log configuration documented; sensitive data excluded; access controlled.
Priority: P0
Effort: 8 pts (M)
Dependencies: AUD-2 security events
NFR-3 CI/CD hardening (SSDF + SLSA targets)

Description: Expand CI beyond build-only to include tests, linting, SAST/dep scanning, artifact provenance/attestation targets. Current CI builds backend and frontend only. 
 
Acceptance criteria:
PR pipeline runs tests + security checks; release pipeline generates provenance artifacts.
Priority: P1
Effort: 13 pts (L)
Six-sprint implementation roadmap
Two-week sprints, guided by ARD success criteria: 100% reports tracked, auditable lifecycles, reduced manual coordination. 

Sprint 1 — Stabilize connectivity + unblock core workflows
Goals: Eliminate “Failed to fetch”; baseline environment config; begin reporting/RLS fixes.
Deliverables:
Migration checklist completed (see final section).
Add queue filter by report_definition_id in UI (link from catalog). 
Acceptance criteria:
UI resolves API base via /health reliably; CORS configured. 
Risks:
Environment mode mismatch (dev-token enabled/disabled) causes auth failures. 
Sprint 2 — Config-driven workflow transitions (backend + UI)
Goals: Replace hard-coded runtime transitions with DB-driven transitions.
Deliverables:
WFT-1 implemented: runtime resolves allowed actions from workflow config.
Submission Detail renders API-driven actions (no local switch). 
Acceptance criteria:
Admin-configured transition shows up in UI without deploy.
Risks:
Misconfiguration could “dead-end” submissions; require config validation.
Sprint 3 — Approval reason codes + reporting scope foundation
Goals: Make approvals and reasons production-grade; enforce scope in analytics.
Deliverables:
APR-1 reason code selection and enforcement.
REP-1 analytics filters + apply_submission_scope.
Acceptance criteria:
FAIL requires configured reason codes. 
Analysts see only scoped analytics. 
Risks:
Filter semantics and stakeholder expectations mismatch.
Sprint 4 — Notifications: routing, templates, dispatcher, in-app center
Goals: Implement ARD reminder and escalation behavior and notification logging.
Deliverables:
APR-3 routing rules, APR-4 templates.
INT-1 dispatcher + delivery attempt records.
Notification Center UI.
Acceptance criteria:
Reminder and escalation notifications are generated, delivered, and recorded. 
Risks:
Email provider integration and identity email claims availability.
Sprint 5 — Security hardening: OIDC + security event logs + audit export snapshots
Goals: Replace dev auth with OIDC; deliver audit export content.
Deliverables:
SEC-1 OIDC validation; dev-token local-only.
AUD-1 export snapshots option.
AUD-2 security events.
Acceptance criteria:
ID token validation honors iss/aud/sub requirements. 
Audit export can include old/new values. 
Risks:
Claim mapping changes from IdP.
Sprint 6 — Admin/config polish + retention by entity type + NFR instrumentation
Goals: Close admin/config and operational NFR gaps.
Deliverables:
ADM-1 workflow designer UI (complete), ADM-3 retention policy usage.
NFR-1 metrics across jobs and transitions; pipeline hardening.
Acceptance criteria:
Retention rules configurable by entity type. 
Metrics exist for generation/delivery/transitions. 
Risks:
Operational overhead; need an owner for rules governance.
Data model and append-only audit/event strategy
Current schema reality and key relationships
Your schema already reflects the ARD’s “append-only event history plus projection tables” pattern. 

Core entities and relationships (high level):

report_definition → 1-to-1 report_schedule_rule → many submission_instance (period cycles) 
submission_instance → many event tables: submission_state_event, task_event, review_decision_event, submission_action_event (append-only) 
artifact_link + artifact_link_event + artifact_mask_policy for doc links (append-only link history + masking) 
audit_event captures cross-cutting audit log. Export exists but needs snapshot option. 
What to add for “full RRLMS” per ARD
The most important missing persistence structures relate to notifications/routing/templates, plus optional enhancements you requested (saved queries, report/submission formats).

SQL DDL examples for additions
These DDL examples assume PostgreSQL as the target runtime DB. 

sql
Copy
-- Notification templates (versioned)
CREATE TABLE notification_template (
  id uuid PRIMARY KEY,
  template_code text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at_utc timestamptz NOT NULL DEFAULT now(),
  created_by text NOT NULL
);

CREATE TABLE notification_template_version (
  id uuid PRIMARY KEY,
  template_id uuid NOT NULL REFERENCES notification_template(id),
  version_no int NOT NULL,
  subject text NOT NULL,
  body_text text NOT NULL,
  body_html text,
  variables_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  published_at_utc timestamptz,
  published_by text,
  UNIQUE(template_id, version_no)
);

-- Routing rules: replace recipients_json list[str] with a selector model
CREATE TABLE notification_routing_rule (
  id uuid PRIMARY KEY,
  code text UNIQUE NOT NULL,
  trigger_event text NOT NULL,
  channel text NOT NULL,                   -- EMAIL | IN_APP | CALENDAR
  template_code text NOT NULL REFERENCES notification_template(template_code),
  recipient_selector_json jsonb NOT NULL,  -- e.g. {"type":"OWNERS"} or {"type":"ROLE_SCOPE","role":"MANAGER","lob":"Medicaid"}
  is_active boolean NOT NULL DEFAULT true,
  created_at_utc timestamptz NOT NULL DEFAULT now(),
  created_by text NOT NULL,
  updated_at_utc timestamptz NOT NULL DEFAULT now(),
  updated_by text NOT NULL
);

-- Delivery attempts (for audit/troubleshooting and retry control)
CREATE TABLE notification_delivery_attempt (
  id uuid PRIMARY KEY,
  notification_event_id uuid NOT NULL,
  attempt_no int NOT NULL,
  provider text NOT NULL,                  -- e.g. "smtp", "graph", "local-sink"
  status text NOT NULL,                    -- SENT | FAILED | RETRYING
  error_message text,
  occurred_at_utc timestamptz NOT NULL DEFAULT now(),
  correlation_id text
);

-- Saved queries (Report Catalog and Submission Queue)
CREATE TABLE saved_query (
  id uuid PRIMARY KEY,
  owner_principal_id text NOT NULL,
  query_scope text NOT NULL,               -- "REPORT_CATALOG" | "SUBMISSION_QUEUE" | "ANALYTICS"
  name text NOT NULL,
  filters_json jsonb NOT NULL,
  is_shared boolean NOT NULL DEFAULT false,
  created_at_utc timestamptz NOT NULL DEFAULT now(),
  updated_at_utc timestamptz NOT NULL DEFAULT now()
);
Audit/event strategy enhancements
Keep the current pattern: append-only domain events + a cross-cutting audit_event stream. This matches ARD requirements for immutability and non-destructive history. 
Extend audit export to optionally include old/new snapshots, because ARD minimum audit content includes old/new. 
Improve security event logging as recommended by OWASP (log auth successes/failures and authorization failures) and align log handling with NIST log management guidance. 
API design, error contracts, and system diagrams
Component architecture
The ARD calls for separation between UI/API/workflow/data/reporting layers. 

UI Layer\nReact + TypeScript

API Layer\nFastAPI + RBAC

Workflow Engine\nTransitions + Tasks + Escalations

Relational Data\nProjections + Event tables

Background Jobs\nGeneration + Reminders

Integrations\nEmail + Calendar + SharePoint Links

Observability\nLogs + Metrics + Tracing



Show code
Workflow state machine baseline
ARD baseline states: Analyst Production → Regulatory Review → Business Owner Review → Plan Approval (if required) → Submitted → Closed. 

SEND_TO_REGULATORY_REVIEW

REGULATORY_REVIEW_PASS

REGULATORY_REVIEW_FAIL

BUSINESS_OWNER_PASS [requires_plan_approval]

BUSINESS_OWNER_PASS [no_plan_approval]

BUSINESS_OWNER_FAIL

PLAN_APPROVAL_PASS

PLAN_APPROVAL_FAIL

CLOSE_SUBMISSION

ANALYST_PRODUCTION

REGULATORY_REVIEW

BUSINESS_OWNER_REVIEW

PLAN_APPROVAL

SUBMITTED

CLOSED



Show code
Endpoint catalog and proposed additions
The repo already exposes a broad /api/v2 surface (reports/submissions/tasks/artifacts/audit/admin). 

Key existing endpoints (selected):

Report definitions: POST/GET/PUT /api/v2/report-definitions, POST /{id}/retire, GET /{id}/versions. 
Submissions: POST /api/v2/submissions/generate, GET /api/v2/submissions?report_definition_id=..., detail + transitions + overrides + submit + extensions + resubmissions + sanctions + close + reviews. 
Audit: GET /api/v2/audit/events, GET /api/v2/audit/export. 
Admin: holiday calendars, role scopes, notification rules, SLA profiles, archive run, integration health. 
Proposed endpoints to complete ARD gaps:

Workflow runtime:
GET /api/v2/submissions/{id}/allowed-transitions (DB-driven)
Workflow config:
POST/PUT /api/v2/workflow-config/templates
POST/PUT /api/v2/workflow-config/states
Notifications:
GET/POST /api/v2/notification/templates
POST /api/v2/notification/templates/{code}/publish
GET/POST /api/v2/notification/routing-rules
POST /api/v2/jobs/notifications/dispatch
GET /api/v2/notifications/inbox (in-app center)
Request/response schema examples
Idempotency

The API already requires Idempotency-Key for key write endpoints. 

It stores and replays prior responses, raising 409 conflict if the same key is reused with different payload. 

Example: POST /api/v2/submissions/{id}/transitions

Request:

json
Copy
{
  "action_code": "SEND_TO_REGULATORY_REVIEW",
  "reason_code": null,
  "comments": "UI transition"
}
Headers:

http
Copy
Idempotency-Key: 2026-03-18T12:34:56Z-<uuid>
RFC 9457 Problem Details error example

RFC 9457 defines a standardized format for machine-readable HTTP API errors and encourages careful security vetting of error details. 

Example: reject without reason code (FAIL):

json
Copy
{
  "type": "https://rrlms.example/problems/validation",
  "title": "Validation failed",
  "status": 400,
  "detail": "rejection_reason_code is required when outcome=FAIL",
  "instance": "/api/v2/submissions/123/reviews",
  "errors": [
    { "pointer": "#/rejection_reason_code", "detail": "required" }
  ]
}
Repo change required: current API uses a custom error envelope, not RFC 9457. 

Delivery readiness: CI/CD, observability, UI/Figma specs, and migration checklist
CI/CD checklist
Current CI only builds backend and frontend; it doesn’t run tests or security checks. 

Recommended CI/CD hardening aligned with SSDF and SLSA:

SSDF: adopt secure development practices and define tasks/checks in pipeline. 
SLSA: generate and publish provenance, make it available and verifiable. 
Checklist:

Build quality
 Unit tests for backend services (scheduler/workflow/policy)
 Frontend typecheck + lint + build
 DB migration tests (apply/rollback in CI)
Security checks
 Dependency vulnerability scanning
 SAST/semgrep rules for auth/logging pitfalls
Supply chain
 Build provenance artifact (SLSA provenance) for releases
 Signed artifacts and immutable release promotion
Observability checklist
ARD requires health checks, correlation IDs, and metrics for schedule generation / notification deliveries / workflow transitions. 

Current state:

Health endpoint exists. 
Correlation ID header exists (X-Correlation-ID) in middleware and is returned in error envelopes. 
Gaps and checklist:

 Metrics emitted (counters/timers) for:
schedule generation runs
transition events
notification dispatch outcomes
 Background job monitoring and alerts
 Correlation propagation into NotificationEvent and JobRun records (already supported in JobRun). 
 Upgrade to W3C traceparent propagation (optional but recommended). 
Security checklist
ARD requirements: RBAC, SSO + MFA, server-side authorization, row-level security, separation of duties, session management, security event logging. 

Current state highlights:

Local dev-token endpoint exists and is controlled by config flag. 
Token decode uses local secret/issuer. 
Application-layer scope exists for submissions/tasks. 
Checklist:

SSO/OIDC
 Validate OIDC tokens (iss, aud, signature, time claims). 
 Map group claims to RoleCode
 Disable dev-token endpoint outside local mode
AuthZ / RLS
 Apply scope enforcement to analytics and exports
 Enforce separation-of-duties checks consistently (beyond one-off checks). 
Security event logging and log management
 Log auth successes/failures and authZ failures (OWASP). 
 Align retention and handling with NIST log management guidance. 
UI wireframe specs and Figma-importable JSON
There is no .fig asset in the repo, but there is a consistent UI design system in CSS: tokens + typography. 

This plan uses those tokens as the basis for Figma frames/components.

Requested Report Catalog improvements

Clickable actions: View details, Edit, Retire, Restore (inactive), Open submissions (filtered).
Inactive/restore flow: add restore endpoint + confirm modal.
Audit metadata display: show created/updated metadata and last version change.
Saved queries: “My Saved Views” dropdown (filters for catalog).
[ASSUMPTION] Report formats and submission-format tracking: set of formats on report definition and capture on submission actions.
Figma-importable JSON (component + frame spec)
[ASSUMPTION] Used with a JSON-to-Figma import workflow (plugin or internal script).

json
Copy
{
  "name": "RRLMS Expansion Wireframes",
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
    "layout": {
      "sideNavWidth": 240,
      "panelRadius": 13,
      "controlRadius": 8,
      "gridGap": 16
    }
  },
  "components": [
    { "name": "TopBar", "type": "container", "props": { "height": 72, "gradient": ["#0d1f14", "#0f3f22"] } },
    { "name": "SideNav", "type": "container", "props": { "width": 240 } },
    { "name": "Panel", "type": "container", "props": { "radius": 13, "borderColor": "line" } },
    { "name": "InlineControls", "type": "layout", "props": { "gap": 12 } },
    { "name": "PrimaryButton", "type": "control", "props": { "gradient": ["brand", "accent"], "radius": 8 } },
    { "name": "DangerButton", "type": "control", "props": { "fill": "danger", "radius": 8 } },
    { "name": "DataTable", "type": "data", "props": { "headerBg": "#eff8f2" } },
    { "name": "Badge", "type": "data", "props": { "radius": 999 } }
  ],
  "frames": [
    {
      "name": "Report Catalog Enhanced",
      "size": { "w": 1440, "h": 980 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "SavedViewsBar", "notes": ["Saved query select", "Quick filters", "Reset"] },
        { "component": "Panel", "name": "CreateOrEditReportForm", "notes": ["Owners multi-add", "Approval rule config", "Schedule offsets", "[ASSUMPTION] report formats multi-select"] },
        { "component": "Panel", "name": "ReportDefinitionsTable", "notes": ["Row actions: View/Edit/Retire/Restore/Open Submissions", "Columns: Internal ID, Name, State, LOB, Freq, Version, Active, Updated At"] },
        { "component": "Panel", "name": "AuditMetadataDrawer", "notes": ["Created by/at, Updated by/at, Last version change, Link to audit events filtered by report"] }
      ]
    },
    {
      "name": "Notification Center",
      "size": { "w": 1440, "h": 900 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "NotificationFilters", "notes": ["Unread only", "Channel", "Date range", "Related submission/task"] },
        { "component": "Panel", "name": "NotificationList", "notes": ["Table: created_at, type, entity, status, actions (mark read/open)"] }
      ]
    },
    {
      "name": "Routing Rules UI",
      "size": { "w": 1440, "h": 980 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "RoutingRulesTable", "notes": ["code, trigger_event, channel, template_code, active"] },
        { "component": "Panel", "name": "RoutingRuleEditor", "notes": ["Recipient selectors: OWNERS, ASSIGNED_ANALYST, ROLE_SCOPE, EXPLICIT", "Test resolve preview"] }
      ]
    },
    {
      "name": "Email Template Manager",
      "size": { "w": 1440, "h": 980 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "TemplateList" },
        { "component": "Panel", "name": "TemplateEditor", "notes": ["Subject, body_html, body_text, variables"] },
        { "component": "Panel", "name": "TemplatePreview", "notes": ["Sample payload + rendered output", "Publish new version"] }
      ]
    },
    {
      "name": "Escalation Config",
      "size": { "w": 1440, "h": 980 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "EscalationRulesTable", "notes": ["workflow, state, task_code, threshold_days, repeat_cadence, notify_role"] },
        { "component": "Panel", "name": "EscalationRuleEditor" }
      ]
    },
    {
      "name": "Audit Explorer Enhanced",
      "size": { "w": 1440, "h": 980 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "AuditFilters", "notes": ["entity_type, entity_id, actor_id, date window, include snapshots"] },
        { "component": "Panel", "name": "AuditTable", "notes": ["action, actor, timestamp, channel, reason, comments, (expand for old/new)"] }
      ]
    }
  ]
}
Migration checklist for “Failed to fetch” and auth mode alignment
The frontend probes multiple possible API bases (including VITE_API_BASE_URL and localhost ports) and requires /health and other paths to exist; it fails with a consolidated error if not reachable. 

Connectivity

 Confirm backend starts and exposes /api/v2/health (and optionally /ready). 
 Ensure frontend VITE_API_BASE_URL matches backend location (recommended in non-local environments). 
 Ensure CORS allows the frontend origin (default allows localhost 5173–5178). 
Auth mode

Local/dev:
 Ensure RRLMS_ALLOW_DEV_TOKEN_ENDPOINT=true so /auth/dev-token works. 
Staging/prod:
 Disable dev-token endpoint.
 Enable OIDC validation and login flow. 
API client

 Standardize error responses to RFC 9457 and update parseError() accordingly (currently expects {error:{code,message}}). 
 
Operational verification

 Validate correlation ID propagation end-to-end (X-Correlation-ID). 
 Validate idempotency behavior on write endpoints. 