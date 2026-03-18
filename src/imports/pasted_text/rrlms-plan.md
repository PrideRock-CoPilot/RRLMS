
RRLMS Implementation-Ready Plan Based on the ARD and Current Repo
Executive summary and assumptions
Executive summary
The current repository is not just a UI shell; it already contains a working RRLMS v2 with a FastAPI backend, a React/TypeScript frontend, Alembic migrations, and a relational/event-history data model. The repo README explicitly claims an implementation aligned to FR‑1 through FR‑7, with exports, auditability, configuration-driven workflow/scheduling, and a breaking /api/v2 contract. 

The ARD (stored in the repo as RRLMS_Application_Needs_Analysis.docx) defines RRLMS as a centralized lifecycle system for regulatory reporting coordination and governance, explicitly excluding automated state portal submissions and report generation. 

It also requires immutable lifecycle history, auditability, configurable scheduling, workflow/task orchestration, approvals/rejections, reporting/analytics, and enterprise security and integrations (SSO, email/notifications, calendar, SharePoint links). 

Even though the repo has significant functionality, the highest-value work remaining to achieve “full RRLMS functionality” (excluding automated portal submissions) is mainly:

Enterprise identity + authorization hardening (real SSO/OIDC, stronger RBAC/SoD enforcement patterns, security event logs). The repo still uses a dev-token JWT scheme and does not validate enterprise IdP tokens. 
Notification/Reminder + Email Routing completion: the ARD requires reminders, escalations, digest options, optional calendar events, and logging of notifications. 

The repo has notification rule tables and basic admin CRUD, but no clear worker/dispatcher that evaluates rules and delivers messages and no “notification center” UI. 
Config UX completion: the backend supports workflow configuration endpoints (transitions, escalation rules, task templates, bindings), but the UI mainly lists templates/bindings and does not provide a true workflow designer or escalation/routing editor. 
Analytics maturity + security: the ARD requires filtering (state/LOB/type/owner/time) and row-level security for reporting queries. 

Current analytics endpoints compute global metrics and do not apply submission scoping. 
Resolve “Failed to fetch” operationally: the frontend throws “Failed to fetch” when it cannot resolve a healthy API base URL via /health. The repo includes a fallback strategy; the fix is typically environment/config/CORS/startup alignment rather than new feature code. 
Assumptions
[ASSUMPTION] The ARD referenced in your request corresponds to the repo document RRLMS_Application_Needs_Analysis.docx (it contains the FR‑1…FR‑7 structure and architectural constraints used throughout the repo). 
[ASSUMPTION] Production deployment will require an enterprise IdP and OIDC token validation. OpenID Connect is defined as an identity layer on top of OAuth 2.0. 
[ASSUMPTION] Standardizing API errors to RFC 9457 Problem Details is a requirement for offshore execution quality (consistent error contracts and easier UI error rendering). 
[ASSUMPTION] For observability, correlation should evolve from a custom header to W3C Trace Context in production environments. The Trace Context spec defines traceparent/tracestate headers for distributed tracing. 
[ASSUMPTION] CI/CD hardening will align with SSDF practices and incorporate supply-chain integrity targets such as SLSA over time. 
[ASSUMPTION] Log management and security logging will follow guidance such as NIST SP 800‑92 and OWASP Logging. 
Primary-source findings from the repo and ARD
Scope and exclusions
The ARD explicitly includes schedule-based submission generation, workflow/state-machine processing, audit retention, and integrations (SSO, email notifications, calendar, SharePoint links). 

The ARD explicitly excludes state submission portals and data source systems integrations, and the solution must remain independent of report generation and state submission portals. 

Architecture and stack decisions
The repo contains an ADR that confirms the chosen foundation stack and emphasizes an append-only event history model plus projection tables for current state; it also calls out that local auth is not production-grade and will be replaced by enterprise IdP integration. 

Current functional coverage
Evidence in the README suggests the repo already includes strong coverage for FR‑1 to FR‑7, including SharePoint URL policy validation, artifact masking, and export job tracking. 

Evidence in code confirms many of these claims:

Scheduling engine computes due dates with business-day adjustment and holiday calendars. 
Workflow transitions, tasks, append-only lifecycle tables exist. 
Audit event table records action, actor, timestamp UTC, channel, reason/comments; and export exists for CSV/XLSX/PDF. 
SharePoint link domain validation exists for artifacts. 
But there are also explicit “productionization” gaps:

API error responses are currently custom “error envelopes” rather than RFC 9457 Problem Details. 
Authentication uses locally-issued JWT dev tokens rather than enterprise OIDC validation. 
Notification rules exist as configuration, but a full reminder/escalation delivery engine and notification UX are not clearly present. 
Analytics endpoints return aggregate global metrics and do not implement the ARD’s filtering and row-level security requirements. 
Gap analysis mapping ARD requirements to current repo status
High-level requirement mapping
ARD requirement area	Status	Evidence
FR‑1 Report Master Data	Partial (backend strong, UI incomplete)	ARD required fields list
; backend supports owners/dependencies/approval rules
; UI creation still hardcodes several governance fields
FR‑2 Scheduling	Implemented (needs ops hardening)	Scheduler computes dates w/ holiday calendars
; ARD key dates
FR‑3 Workflow/Tasks	Implemented core + Config endpoints; UX partial	Workflow config APIs exist
; UI lists templates but doesn’t edit/design
FR‑4 Review/Approval	Implemented core; Email routing missing	Review event model exists
; ARD requires review/approval handling
; notifications/routing required
FR‑5 Submission tracking	Implemented core; UX incomplete	Submission action events exist
; README lists extension/resubmission/sanctions/close
FR‑6 Documents/Artifacts	Implemented core; reporting/UI polish needed	SharePoint domain validation exists
; ARD requires audit-logged artifacts
FR‑7 Reporting/Analytics	Partial (filters + RLS missing)	ARD says filters + RLS required
; analytics currently global metrics
Data & Audit requirements	Implemented core; exports missing old/new fields	ARD audit minimum fields
; audit table includes old/new JSON
; export omits old/new in CSV/XLSX/PDF
Security & Access Control	Partial (dev-token auth; uneven RLS enforcement)	ARD requires SSO/RBAC/RLS/security event logs
; dev-token endpoint exists
; app-layer scoping exists for submissions
Integrations	Partial (SharePoint strong; email/calendar incomplete)	ARD integrations list
; SharePoint validator exists
; admin “integration health” reports local sinks
NFRs	Partial (correlation ID present; metrics/alerts not implemented)	Correlation ID middleware sets header
; ARD requires metrics/alerts

Current vs required fields tables
Report definition fields required by ARD vs current implementation
Field group	Required by ARD	Current status
Internal report id, state report id, name/desc, type	Yes
Implemented in backend and UI
Frequency + year type	Yes
Implemented; UI supports selection
Assigned analyst	Yes
Implemented in backend and UI
Business owners + SMEs	Yes
Partially modeled as owners; UI only has “Owner Principal” and no SME editor
Vendor dependencies	Yes
Partially supported via dependencies (report-to-report); not clearly via vendor dependency entities
Approval requirements and rejection codes	Yes
Backend supports approval_rule; UI hardcodes rejection codes today
SLA definitions	Yes
SLA profiles exist in admin, but report catalog UI uses free-text SLA code without validation UX
Links to BRD/RMP/templates	Yes
Artifacts exist for submissions/tasks; report-level links are not evident as first-class entities in UI or API

Submission key dates required by ARD vs current implementation
Key date	Required by ARD	Current status
Period start/end	Yes
Implemented in submission_instance
Internal Data Ready	Yes
Implemented and computed by scheduler
Internal Delivery (IDD)	Yes
Implemented and computed by scheduler
Due to Plan	Yes
Implemented and computed by scheduler
Due to State	Yes
Implemented and computed by scheduler

Enhanced prioritized backlog grouped by module
Prioritization approach
Priorities are assigned to maximize compliance with ARD “system acceptance” criteria and to unblock production readiness:

P0: Required to meet ARD acceptance criteria, security, auditability, or to enable core operational use.
P1: Important for scale, configuration UX, compliance maturity, and stakeholder adoption.
P2: Enhancements and “enterprise polish” after core readiness.
Effort uses both story points and T‑shirt size:
S = 3–5 pts, M = 8 pts, L = 13 pts, XL = 21 pts.

Prioritized feature table
Epic	Priority	Effort
Enterprise SSO/OIDC + RBAC hardening	P0	XL
Notification engine + email routing + notification center	P0	XL
Analytics filters + row-level security enforcement	P0	L
Workflow designer UX + missing config endpoints	P0	XL
Fix “Failed to fetch” migration + env/CORS standards	P0	M

Backlog by module
Below, each item includes description, acceptance criteria, priority, estimate, dependencies, and 2–3 sample test cases.

Report Master Data
RMD‑1 Report definition governance UI completion

Description: Extend Report Catalog UI to fully manage ARD-required report definition fields: owner/SME types, dependencies, approval rules (required approvers + rejection codes), SLA profile selection, and schedule rule editing rather than hardcoded defaults. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: ADM‑3, ADM‑4, SEC‑1
Acceptance criteria:
UI supports editing schedule offsets, business-day adjustment, and holiday calendar code per report.
UI supports adding multiple owners and SME entries (owner types), not a single “Owner Principal”.
UI uses backend-defined rejection code sets (no hardcoded UI list).
Test cases:
Create report with multiple owners + SMEs → GET report returns those owners in owners array.
Update approval rule rejection codes in UI → creating a FAIL review requires a selected reason from configured set.
Attempt report update with non-admin role → API returns 403.
RMD‑2 Report-level artifact links

Description: Add “report definition artifacts” for BRD/RMP/template reference links, separate from submission/task artifacts (ARD requirement). 
Priority: P1
Estimate: 8 pts (M)
Dependencies: DOC‑1, SEC‑2, AUD‑2
Acceptance criteria:
Report definitions can have artifact links (BRD/RMP/template classification).
All add/replace/remove actions are audit-logged.
Test cases:
Add a BRD link → appears in report definition detail and creates audit_event.
Replace link → prior link remains in history event table.
RMD‑3 Vendor dependency modeling

Description: Add first-class “vendor dependency” entities (system/vendor name, SLA, contacts) rather than only report-to-report dependencies. 
Priority: P1
Estimate: 8 pts (M)
Dependencies: ADM‑4
Acceptance criteria:
Report definition can reference vendor dependencies.
Vendor dependency changes are versioned and audit-logged.
Test cases:
Add vendor dependency to report → list endpoint shows it.
Attempt to delete vendor dependency referenced by active reports → blocked with clear error.
Submission Scheduling
SCH‑1 Scheduling configuration UX for offsets and holiday calendars

Description: Make schedule rule configurable via UI (offsets, business-day adjustment mode, holiday calendar selection). Backend supports schedule rules already. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: ADM‑2
Acceptance criteria:
UI supports selecting a holiday calendar code and validating it exists.
Generating submissions uses configured offsets, not hardcoded defaults.
Test cases:
Configure due_to_state_offset_days=10 and regenerate → due_to_state_date updates accordingly.
Set holiday calendar and verify business-day adjustment moves dates off holidays.
SCH‑2 Scheduled generation job and recalculation policy

Description: Implement an operational “job runner” to generate submissions for a rolling window and to recalculate when calendars/rules change (without breaking immutability—use events and overrides). 
Priority: P1
Estimate: 13 pts (L)
Dependencies: NFR‑3, AUD‑3
Acceptance criteria:
Job creates JobRun record and emits audit events.
Recalculation strategy is explicit (e.g., only future periods or only when forced).
Test cases:
Run job twice with same window → idempotent behavior (no duplicates).
Change holiday calendar and run “recalc future” → only future submissions updated.
Workflow and Tasks
WFT‑1 Replace hard-coded UI transitions with API-driven available actions

Description: Submission Detail currently hardcodes transition options by current state (switch statement). Replace with API-returned “allowed transitions” derived from workflow config tables and role. 
Priority: P0
Estimate: 8 pts (M)
Dependencies: SEC‑2
Acceptance criteria:
UI calls GET /submissions/{id}/actions (new) and renders returned actions.
Admin-configured transitions appear without code changes.
Test cases:
Add a new transition via workflow-config endpoints → UI shows it for eligible role.
Unauthorized role cannot see or execute restricted transition.
WFT‑2 Workflow designer UX and missing create endpoints

Description: Backend supports creating transitions/task templates/escalation rules/bindings, but lacks endpoints and UI for creating templates/states and editing them end-to-end. Build a workflow designer UI and complete backend config surface. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: AUD‑2, SEC‑1
Acceptance criteria:
Admin can create workflow templates and states, then define transitions and task templates.
Binding rules can be created to route reports to the correct workflow template.
Test cases:
Create workflow template with 6 states → template appears in /workflows/templates.
Create binding for LOB+state → new report uses that workflow on generated submissions.
WFT‑3 Escalation evaluation engine

Description: ARD requires escalation notifications for overdue tasks/missed milestones. Implement a job that evaluates escalation rules and generates notification events (then delivered via integration). 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: INT‑1, INT‑2, ADM‑5
Acceptance criteria:
Overdue tasks trigger notification events per configured rules (threshold + repeat cadence).
Escalations are logged and deduplicated.
Test cases:
Task due_date is T‑3 days overdue → escalation rule threshold 1 day triggers notification.
Running job twice within repeat window does not create duplicates.
Review, Approval, and Email Routing
APR‑1 Approval UX and reason code enforcement from configuration

Description: UI currently hardcodes FAIL reason code in review action. Replace with configured rejection codes from the report’s approval_rule. 
Priority: P0
Estimate: 8 pts (M)
Dependencies: RMD‑1
Acceptance criteria:
FAIL requires selecting a reason code; PASS does not.
Reason code list is sourced from report definition configuration.
Test cases:
Attempt FAIL without reason → API 400 with validation error.
Change rejection code set for report → UI reflects updated list.
APR‑2 Multi-approver rules and attestation policy

Description: Implement multi-business-owner approvals (where required) and explicit compliance attestation patterns for plan approval. 
Priority: P1
Estimate: 13 pts (L)
Dependencies: SEC‑2, ADM‑4
Acceptance criteria:
Reports can require approvals from N approvers (all-of or quorum).
Attestation step captures actor, timestamp, and (optional) attestation statement ID.
Test cases:
Two-owner configured report → submission cannot advance until both approve.
Audit export shows both approvals separately.
APR‑3 Routing rules for approval requests and review notifications

Description: Implement routing rules that can target recipients dynamically (e.g., report owners, assigned analyst, role-scope principals, explicit emails). Current notification_rule.recipients_json is just list[str], which is insufficient for enterprise routing. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: SEC‑1, INT‑1, ADM‑5
Acceptance criteria:
Routing can resolve “report owners”, “assigned analyst”, “role scope: MANAGER for LOB X”, and “explicit email list”.
Routing resolution is logged for audit/troubleshooting. 
Test cases:
Approval requested event routes to configured owner principals.
Role-scope routing resolves to correct principal(s) by LOB/state and sends to their emails.
APR‑4 Email template library with versioning

Description: Create admin-managed templates (subject/body variables, HTML + text), stored with version history; integrate template selection via routing rules (template_code). 
Priority: P0
Estimate: 13 pts (L)
Dependencies: AUD‑2
Acceptance criteria:
Admin can create and version templates; active version used for delivery.
Template variables are validated (missing variables flagged).
Test cases:
Set template with ${submission_id} variable and trigger notification → rendered email includes correct ID.
Publish new template version → next message uses new version.
Submission Tracking
SUB‑1 Dedicated UI for submit/extension/resubmission/sanctions

Description: Submission Detail currently triggers these actions via a single “Lifecycle Actions” panel; add dedicated modals/forms with required fields and better audit trail previews (method, dates, reasons, amounts, status). 
Priority: P1
Estimate: 13 pts (L)
Dependencies: AUD‑2, SEC‑2
Acceptance criteria:
Submit action captures submission date, method, and optional comments.
Extension request and decision capture days requested/approved + decision outcome.
Sanctions capture amount, status, reason, and optional supporting artifact link.
Test cases:
Sanction recorded without amount → validation error.
Audit shows separate submission_action_event entries for extension request and decision.
SUB‑2 Normalize sanctions into structured table

Description: Sanctions are currently stored as action payload JSON; implement structured sanction table for reporting and entitlements while still preserving append-only events. 
Priority: P2
Estimate: 8 pts (M)
Dependencies: SEC‑3
Acceptance criteria:
Sanction record has deterministic fields (amount, status, assessed_at, resolved_at).
Audit/event history remains append-only and linked.
Test cases:
Compliance role can view sanction fields; analyst role sees masked amounts if configured.
Analytics query for open_sanctions_count uses structured table and matches event totals.
Documents and Artifacts
DOC‑1 Artifact event history UI and masking policy UX

Description: Backend records artifact add/replace/remove and supports mask policies; UI should show artifact history and allow COMPLIANCE/admin masking with reason. 
Priority: P1
Estimate: 8 pts (M)
Dependencies: SEC‑2
Acceptance criteria:
Artifact history is visible per artifact, showing old/new values.
Mask/unmask requires reason and is audit logged.
Test cases:
Analyst sees "MASKED" URL when masked; compliance sees real URL.
Artifact replace records an artifact_link_event row.
Reporting and Analytics
REP‑1 Add filters and row-level security to analytics

Description: ARD requires filters by state/LOB/report type/owner/time and mandates row-level security. Current analytics generates global metrics without scoping. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: SEC‑2
Acceptance criteria:
Analytics endpoints accept filter params and apply them to queries.
Analytics respects submission scope rules (reuse apply_submission_scope). 
Test cases:
Analyst queries analytics → counts reflect only assigned/authorized submissions.
Filter by market_state reduces counts correctly.
REP‑2 Saved report presets and export filters

Description: Store user/team presets for common analytics views and include filters in export job records. 
Priority: P2
Estimate: 8 pts (M)
Dependencies: REP‑1
Acceptance criteria:
User can save a preset (name + filters).
Export jobs persist and display filter set and who requested it (already has ExportJob table). 
Test cases:
Load preset restores filters and refreshes metrics.
Export job center lists the preset filters.
Audit
AUD‑1 Audit export includes old/new values option

Description: ARD audit minimum includes old/new values; current export omits those fields. Add “include snapshots” export option (CSV with JSON columns or zipped JSON). 
Priority: P0
Estimate: 8 pts (M)
Dependencies: NFR‑1
Acceptance criteria:
Export can include old/new JSON, actor, timestamp UTC, channel, reason/comments.
Export is access-controlled (admin/audit roles).
Test cases:
Export with snapshots includes old/new for state transitions and overrides.
Export without snapshots matches existing outputs.
AUD‑2 Security event audit logging

Description: ARD requires security events logged (permission denials/admin changes). Add explicit audit_event writes for authz denials and sensitive admin config changes. 
Priority: P0
Estimate: 8 pts (M)
Dependencies: SEC‑1
Acceptance criteria:
Every 403 includes a security log event (without PII in traces/correlation headers).
Admin config changes emit structured audit events.
Test cases:
Unauthorized transition attempt → 403 and audit entry written.
Admin changes workflow transition → audit event reflects new values.
Security and RBAC
SEC‑1 Replace dev-token auth with enterprise OIDC validation

Description: Implement OIDC authentication (issuer, JWKS, audience validation), map claims/groups to roles, preserve dev-token in local-only mode. Repo currently issues local JWT tokens. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: NFR‑3
Acceptance criteria:
In production mode, dev-token endpoint disabled and API validates IdP-issued JWTs.
Role mapping strategy documented and configurable.
Test cases:
Valid IdP token grants access; token with wrong issuer/audience rejected.
Claims mapping produces correct role for user group.
SEC‑2 RBAC/RLS consistency across modules

Description: Submissions are scoped via apply_submission_scope, but analytics and other modules must consistently respect scope. Also ensure SoD constraints (e.g., analyst cannot transition unassigned submissions). 
Priority: P0
Estimate: 13 pts (L)
Dependencies: SEC‑1
Acceptance criteria:
All read APIs enforce scope when data is submission-derived (submissions, tasks, analytics, exports).
All write APIs enforce both role and scoped write access.
Test cases:
Analyst cannot view another analyst’s submissions via list or detail.
Manager scope by LOB+state works as expected.
Integrations: email, calendar, SharePoint
INT‑1 Notification dispatcher and email delivery adapter

Description: Implement background dispatcher that reads queued notification events, renders templates, sends via email provider, records delivery attempts and final status. ARD requires notifications and logging. 
Priority: P0
Estimate: 21 pts (XL)
Dependencies: APR‑3, APR‑4, NFR‑3
Acceptance criteria:
Delivery attempts recorded in notification_delivery_attempt.
Retries and dead-letter behavior defined for failures.
Test cases:
Simulated provider failure triggers retry and stores error_message.
Successful send marks notification_event status SENT and writes audit.
INT‑2 Notification center (in-app)

Description: Add IN_APP notifications for reminders/escalations/approval requests and a UI “Notification Center” with read/unread and filters by submission/task. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: APR‑3, NFR‑2
Acceptance criteria:
Users can view notifications, click through to submission/task, mark read.
Notification delivery is logged for audit/troubleshooting. 
Test cases:
Creating escalation produces IN_APP + EMAIL notifications according to rules.
Mark-as-read updates state without deleting records.
INT‑3 Calendar milestone generation

Description: Implement optional calendar ICS output for IDD / due-to-plan / due-to-state reminders, controlled by SLA policy settings. 
Priority: P2
Estimate: 8 pts (M)
Dependencies: SCH‑1, INT‑1
Acceptance criteria:
Calendar events generated for configured milestones only.
Events reference submission ID and include relevant dates.
Test cases:
Enable milestone generation → ICS export contains due-to-state event.
Disable milestone generation → no calendar events produced.
Admin and Config
ADM‑1 Escalation configuration UI

Description: Provide UI to configure escalation rules (threshold days, notify role, repeat cadence) to match workflow config APIs; currently only list views exist. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: WFT‑3
Acceptance criteria:
Admin can create/edit/deactivate escalation rules.
UI validates rule completeness (threshold, role, cadence).
Test cases:
Create rule and verify it appears in list and drives escalation engine.
Disable rule and verify no new notifications are generated.
ADM‑2 Holiday calendar and retention policy UX completion

Description: Calendar CRUD exists; add stronger UX for active calendar selection, imports, and retention policy configuration matching ARD retention/archiving requirements. 
Priority: P1
Estimate: 13 pts (L)
Dependencies: SCH‑2, AUD‑3
Acceptance criteria:
Admin can define retention per entity type and run archive job safely.
Test cases:
Set retention for submissions to 7 years → archive job marks eligible closed submissions.
Audit export still finds archived submissions by ID.
ADM‑3 Code lists for “reason codes”

Description: Create code-list management (override reasons, rejection reasons, submission action reason codes). Today, UI and seed data rely on hardcoded example strings. 
Priority: P0
Estimate: 8 pts (M)
Dependencies: RMD‑1, APR‑1
Acceptance criteria:
Admin can manage code lists by category.
APIs validate codes exist and are active.
Test cases:
Reject submission with inactive reason code → validation error.
Activate new reason code → appears in UI dropdowns.
Non-functional requirements
NFR‑1 Adopt RFC 9457 Problem Details for API errors

Description: Replace the current custom error envelope with RFC 9457 responses (keeping backward compatibility or version gating). Current error format is {error: {code,message}}. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: UI client error handling update
Acceptance criteria:
Validation, auth, and conflict errors return application/problem+json with type/title/status/detail. 
Frontend renders field-level validation errors cleanly.
Test cases:
Missing required field returns Problem Details with field pointers.
Conflict idempotency key mismatch returns Problem Details 409.
NFR‑2 Observability: correlation IDs + metrics + alerts

Description: Correlation ID exists via X-Correlation-ID; add metrics for schedule generation, notifications, workflow transitions, and alerting hooks. 
Priority: P0
Estimate: 13 pts (L)
Dependencies: INT‑1, SCH‑2
Acceptance criteria:
Key jobs record JobRun entries with correlation IDs. 
Alerts fire when generation or notification dispatch errors occur.
Test cases:
Job failure persists details_json and increments retry_count.
Metrics counters increment on each workflow transition.
NFR‑3 CI/CD hardening aligned to SSDF and supply-chain goals

Description: CI exists for backend tests and frontend build; extend pipeline with security scanning and provenance steps aligned to SSDF and SLSA maturity. 
 
Priority: P1
Estimate: 8 pts (M)
Acceptance criteria:
Dependency scanning and SAST run on PRs.
Build artifacts are signed or attested in later phases (roadmap).
Test cases:
Introducing vulnerable dependency fails pipeline.
Release build produces provenance statement (phase-target).
Six-sprint implementation roadmap
Each sprint is two weeks. The roadmap assumes the repo’s current v2 vertical slice is functional and focuses on “full functionality” completion and production hardening.

Sprint goal: stabilize integration and close P0 security/reporting gaps
Goals:
Fix “Failed to fetch” issues systematically (env, health, CORS, base URL). 
Add analytics scoping + filters foundation (REP‑1). 
Deliverables:
Migration checklist executed (see final section).
apply_submission_scope applied to analytics queries; basic filters (market_state, lob, date range).
Acceptance criteria:
Analyst sees scoped analytics counts only.
UI loads without “Failed to fetch” when started using repo scripts. 
Risks:
Hidden env conflicts: Vite port/host mismatch vs backend CORS list. 
Sprint goal: workflow configurability and UI dynamic actions
Goals:
Implement WFT‑1 and start WFT‑2.
Deliverables:
New endpoint GET /submissions/{id}/available-actions (or similar).
Submission Detail uses API-driven actions, not hardcoded switch. 
Workflow config UI begins: transitions/task templates/escalation rules editor (create + list).
Acceptance criteria:
Adding a transition via admin config appears in UI actions without frontend code changes.
Risks:
Workflow misconfiguration can brick transitions; need validation rules and safe defaults.
Sprint goal: notification foundations and email routing rules
Goals:
Implement APR‑3 (routing rules model) and build notification event generation for key triggers.
Deliverables:
Routing rule model + APIs + Admin UI (routing rule editor).
Notification event creation for:
submission due soon (T‑30/T‑14/T‑7/T‑1),
task overdue,
approval requested. 
Acceptance criteria:
Notification events are created and visible in admin “notification event explorer” (new screen).
Risks:
Recipient resolution ambiguity (role vs principal vs email). Must standardize recipient schema early.
Sprint goal: email templates and dispatcher plus notification center UI
Goals:
Implement APR‑4, INT‑1, INT‑2.
Deliverables:
Template library with versioning + UI editor (subject/body/variables).
Dispatcher worker mode (local sink first) records delivery attempts. 
Notification Center UI for IN_APP channel.
Acceptance criteria:
Trigger “due soon” notification → appears in Notification Center and “email sink” shows delivery attempt recorded.
Risks:
Worker execution model depends on deployment environment (Databricks app vs separate worker). Decide early.
Sprint goal: enterprise SSO/OIDC and security event logging
Goals:
Implement SEC‑1, SEC‑2 baseline, and AUD‑2 security events.
Deliverables:
OIDC validation module (issuer/JWKS/audience) and role mapping. 
Dev-token disabled in non-local env. 
Security event audit logging for 403/401 patterns.
Acceptance criteria:
Only IdP tokens work in staging mode; audit role is read-only across endpoints. 
Risks:
IdP claim mapping changes; mitigate with config-driven claim mapping.
Sprint goal: audit export completion, retention/archiving, and NFR hardening
Goals:
Implement AUD‑1, ADM‑2, NFR‑1/NFR‑2/NFR‑3 closeout items.
Deliverables:
Audit export “include snapshots” option; export by submission/time window. 
Retention policy configuration and archive job improvements. 
Error contract migration plan to RFC 9457. 
CI/CD enhancements aligned to SSDF and log management policies. 
Acceptance criteria:
Audit exports satisfy ARD minimum content; retention job produces deterministic results.
Risks:
Error format migration can break UI; mitigate via versioning or dual-format support.
Data model proposal and append-only audit strategy with SQL DDL
Strategy
The repo already implements the core ARD requirement of immutable lifecycle history via append-only event tables (submission_state_event, review_decision_event, submission_action_event, task_event, artifact_link_event) and a universal audit_event. 

The recommended enhancement is to extend the model to cover:

report-level artifacts,
approval routing rules and template versioning,
notification inbox semantics, while keeping the existing append-only event approach.
Proposed tables not clearly present today
SQL examples below are implementation-ready and designed to fit into the existing SQLAlchemy/Alembic pattern.

sql
Copy
-- Report-level artifacts (BRD/RMP/template references)
CREATE TABLE report_artifact_link (
  id TEXT PRIMARY KEY,
  report_definition_id TEXT NOT NULL,
  artifact_type TEXT NOT NULL,         -- BRD | RMP | TEMPLATE | OTHER
  url TEXT NOT NULL,
  title TEXT NULL,
  version_label TEXT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at_utc TEXT NOT NULL,
  created_by TEXT NOT NULL
);

CREATE TABLE report_artifact_event (
  id TEXT PRIMARY KEY,
  report_artifact_link_id TEXT NOT NULL,
  action_type TEXT NOT NULL,           -- ADD | REPLACE | REMOVE | ACTIVATE | DEACTIVATE
  old_value_json TEXT NULL,
  new_value_json TEXT NULL,
  occurred_at_utc TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL
);

-- Email/in-app template definitions with versioning
CREATE TABLE notification_template (
  id TEXT PRIMARY KEY,
  template_code TEXT NOT NULL UNIQUE,     -- e.g., "submission_due_soon"
  name TEXT NOT NULL,
  description TEXT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at_utc TEXT NOT NULL,
  created_by TEXT NOT NULL
);

CREATE TABLE notification_template_version (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL,
  version_no INTEGER NOT NULL,
  subject TEXT NOT NULL,
  body_text TEXT NOT NULL,
  body_html TEXT NULL,
  variables_json TEXT NOT NULL,           -- array of variable names
  published_at_utc TEXT NULL,
  published_by TEXT NULL,
  UNIQUE(template_id, version_no)
);

-- Routing rules: resolve recipients dynamically
CREATE TABLE notification_routing_rule (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  trigger_event TEXT NOT NULL,            -- e.g., "TASK_OVERDUE"
  channel TEXT NOT NULL,                  -- "EMAIL" | "IN_APP" | "CALENDAR"
  template_code TEXT NOT NULL,
  recipient_selector_json TEXT NOT NULL,  -- schema: role_scopec, report_owner, assigned_analyst, explicit_emails, etc
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at_utc TEXT NOT NULL,
  created_by TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL,
  updated_by TEXT NOT NULL
);

-- In-app inbox semantics (optional; can also extend notification_event)
CREATE TABLE user_notification (
  id TEXT PRIMARY KEY,
  recipient_principal_id TEXT NOT NULL,
  notification_event_id TEXT NOT NULL,
  created_at_utc TEXT NOT NULL,
  read_at_utc TEXT NULL,
  archived_at_utc TEXT NULL
);
Append-only audit/event rules
Operational rules to enforce append-only behavior:

Never update/delete event tables; insert new rows instead.
For projection tables (e.g., submission_instance current_state), updates are allowed but must always emit:
a lifecycle event row, and
an audit_event row. 
Minimal audit event fields required by ARD are already largely present (entity/action/old+new/actor+role/UTC/channel/reason/comments). 

API design, mermaid diagrams, and Figma-importable UI specs
API module endpoints
The repo already has most v2 modules; the plan adds only what is missing for “full functionality”.

Report Master Data

Existing: GET/POST/PUT /api/v2/report-definitions, POST /{id}/retire, versions list. 
Add:
GET/POST /api/v2/report-definitions/{id}/artifacts
GET /api/v2/report-definitions/{id}/dependencies/vendors
Submission Scheduling

Existing: POST /api/v2/submissions/generate (idempotent), list/detail. 
Add:
POST /api/v2/jobs/schedule-generation/run
POST /api/v2/jobs/schedule-recalc/run
Workflow/Tasks

Existing: POST /api/v2/submissions/{id}/transitions and workflow config endpoints. 
Add:
GET /api/v2/submissions/{id}/available-actions
POST /api/v2/workflow-config/templates
POST /api/v2/workflow-config/states
Review/Approval & Email Routing

Existing: POST /api/v2/submissions/{id}/reviews (idempotent). 
Add:
GET/POST /api/v2/notification-routing-rules
GET/POST /api/v2/notification-templates
POST /api/v2/notification-templates/{code}/publish
Notifications

Add (new):
GET /api/v2/notifications/inbox
POST /api/v2/notifications/{id}/read
GET /api/v2/notifications/events (admin/audit)
Audit

Existing: GET /api/v2/audit/events, GET /api/v2/audit/export. 
Add:
GET /api/v2/audit/export?include_snapshots=true
RBAC checks and idempotency strategy
The repo uses role-based dependency checks (require_roles) and also implements submission scoping in the service layer. 
Idempotency is implemented via an Idempotency-Key header stored with a payload hash, returning the prior response if the same key/payload repeats and raising conflict if the payload differs. 
Conceptually, idempotency aligns to HTTP semantics and safe retries for idempotent operations, even though Idempotency-Key is an application convention rather than an HTTP standard header. 

RFC 9457 Problem Details example
RFC 9457 defines a standard “problem detail” structure for HTTP API errors. 

Example (validation error):

json
Copy
{
  "type": "https://rrlms.example/problems/validation",
  "title": "Validation failed",
  "status": 400,
  "detail": "rejection_reason_code is required when outcome=FAIL",
  "instance": "/api/v2/submissions/abc/reviews",
  "errors": [
    { "pointer": "#/rejection_reason_code", "detail": "required" }
  ]
}
Mermaid component architecture diagram
HTTPS

React UI\nRole-based pages

FastAPI API v2\nAuthN/AuthZ + Domain services

Relational DB\nProjections + event tables

Job Runner / Worker\nGeneration + reminders + escalations

Integration Adapters\nEmail / In-app / Calendar / SharePoint validation

Observability\nLogs/Metrics/Tracing



Show code
Mermaid workflow state machine diagram
Baseline workflow states are specified in the ARD. 

SEND_TO_REGULATORY_REVIEW

REGULATORY_REVIEW_PASS

REGULATORY_REVIEW_FAIL

BUSINESS_OWNER_FAIL

BUSINESS_OWNER_PASS [requires_plan_approval]

BUSINESS_OWNER_PASS [no_plan_approval]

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
UI wireframe specs and Figma-importable component descriptions
The repo’s UI design tokens are defined in CSS variables and typography imports (fonts and colors). 

The following “Figma JSON spec” is designed for use with a JSON-to-Figma import pipeline (custom script or plugin). It matches the existing look-and-feel: top bar gradient, 240px side nav, panel styling, and fonts. 

json
Copy
{
  "name": "RRLMS Admin + Notifications Expansion",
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
    { "name": "Panel", "type": "container", "props": { "borderColor": "line", "radius": 13 } },
    { "name": "ButtonPrimary", "type": "control", "props": { "gradient": ["brand", "accent"], "radius": 8 } },
    { "name": "ButtonDanger", "type": "control", "props": { "fill": "danger", "radius": 8 } },
    { "name": "DataTable", "type": "data", "props": { "headerBg": "#eff8f2" } },
    { "name": "Badge", "type": "data", "props": { "radius": 999 } },
    { "name": "InlineFormGrid", "type": "layout", "props": { "columns": 2, "gap": 12 } }
  ],
  "frames": [
    {
      "name": "Notification Center",
      "size": { "w": 1440, "h": 900 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "NotificationFilters" },
        { "component": "Panel", "name": "NotificationInboxTable" },
        { "component": "Panel", "name": "NotificationDetailDrawer" }
      ],
      "notes": [
        "Filters: channel, unread-only, submission id, task id, date range",
        "Table columns: created_at, type, related entity, status, actions (mark read, open submission)"
      ]
    },
    {
      "name": "Email Template Manager",
      "size": { "w": 1440, "h": 1000 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "TemplateList" },
        { "component": "Panel", "name": "TemplateEditor" },
        { "component": "Panel", "name": "TemplatePreviewAndVariables" }
      ],
      "notes": [
        "Template list: template_code, name, active, current version, last published",
        "Editor: subject, html body, text body, variables JSON schema",
        "Preview: sample payload entry + render result"
      ]
    },
    {
      "name": "Routing Rules",
      "size": { "w": 1440, "h": 1000 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "RoutingRuleList" },
        { "component": "Panel", "name": "RoutingRuleEditor" }
      ],
      "notes": [
        "Rule fields: code, trigger_event, channel, template_code, recipient selectors",
        "Recipient selectors: report owners, assigned analyst, role scopes, explicit emails"
      ]
    },
    {
      "name": "Escalation Config",
      "size": { "w": 1440, "h": 1000 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "EscalationRuleList" },
        { "component": "Panel", "name": "EscalationRuleEditor" }
      ],
      "notes": [
        "Editor fields: workflow_template, state(optional), task_code(optional), threshold_days, repeat_every_hours, notify_role"
      ]
    },
    {
      "name": "Workflow Designer",
      "size": { "w": 1440, "h": 1100 },
      "layout": "topbar+sidenav+content",
      "content": [
        { "component": "Panel", "name": "WorkflowTemplateList" },
        { "component": "Panel", "name": "StateDesignerCanvas" },
        { "component": "Panel", "name": "TransitionsAndTaskTemplates" }
      ],
      "notes": [
        "Canvas shows ordered states and transitions; drag reorder; add/remove",
        "Transition editor enforces required_role and prevents invalid loops unless flagged"
      ]
    }
  ]
}
Migration checklist to connect existing UI to backend and fix “Failed to fetch”
The frontend uses a base URL fallback strategy and will throw “Failed to fetch” if it cannot reach any /api/v2/health endpoint. 

Connectivity and environment alignment
Confirm backend is running and reachable:
GET /api/v2/health returns status ok. 
Confirm CORS allows the UI origin:
Backend uses RRLMS_CORS_ORIGINS and allows configured origins. 
Configure VITE_API_BASE_URL for consistent deployments (recommended):
Set to http://127.0.0.1:8000/api/v2 (local dev) or to the deployed API base.
Frontend auth and startup
For local dev:
Use the built-in dev token flow:
POST /api/v2/auth/dev-token
UI auto-manages tokens in the top bar and supports a fake-login sign-in screen. 
Ensure dev-token endpoint is enabled in local config:
RRLMS_ALLOW_DEV_TOKEN_ENDPOINT=true (default). 
Common “Failed to fetch” root causes and fixes
Backend not running on expected port:
Fix: run via start-dev.bat or start backend manually (uvicorn on port 8000). 
Wrong API base URL in deployment:
Fix: set VITE_API_BASE_URL at build/deploy time; verify health endpoint.
CORS blocked (browser console shows CORS errors):
Fix: add UI origin to RRLMS_CORS_ORIGINS. 
UI served from backend vs separate host:
If serving frontend from backend static mount, ensure you built frontend/dist; backend conditionally mounts it. 
API wiring priority sequence
To quickly stabilize the core user journey:

Auth: /api/v2/auth/dev-token, /api/v2/auth/me
Report Catalog: /api/v2/report-definitions
Submission queue: /api/v2/submissions, /api/v2/submissions/generate
Submission detail: /api/v2/submissions/{id}, /transitions, /reviews, /tasks, /artifacts
Admin config: /api/v2/admin/*, /api/v2/workflow-config/*
Analytics + exports: /api/v2/analytics/*, /api/v2/exports/*
Audit: /api/v2/audit/*
Standards and guidance cited for implementation quality: RFC 9457 Problem Details 
; HTTP semantics/idempotency 
; OpenID Connect Core 
; W3C Trace Context 
; SSDF 
; NIST log management 
; SLSA 
; OWASP Logging 
.