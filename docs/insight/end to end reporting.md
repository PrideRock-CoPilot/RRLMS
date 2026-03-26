# Comprehensive End-to-End Regulatory Reporting Workflows for Medicaid, Medicare, and ACA Exchanges Across Multiple States

Breadcrumbs: docs > insight > end to end reporting

## Purpose

Capture research and workflow design guidance for multi-program regulatory reporting operations.

## Content

Executive summary
Designing a truly end-to-end regulatory reporting workflow across multiple U.S. states (states unspecified) is less about drawing the “happy path” and more about engineering a repeatable control system that survives: (a) different submission endpoints (state agency portals vs CMS contractor mailboxes), (b) different payload standards (X12 vs flat files vs Excel/templates), (c) multi-stage technical acknowledgments (TA1 → 999 → 277CA patterns), and (d) regulator rules that impose hard deadlines and no-after-deadline correction rules (notably Exchange risk adjustment). 

Across Medicaid, Medicare, and Exchanges, the workflow must clearly separate four concepts that are frequently conflated in diagrams: internal approval, technical acceptance, business-rule acceptance, and regulatory final disposition (accepted vs returned). This separation matters because regulators often accept a file at the transport/syntax layer while rejecting subsets at the record level (or later via data quality assessments). 

A multi-state operating model should be built around a canonical “Regulatory Package” object (report instance) with standardized metadata (program, state/jurisdiction, reporting period, template/version, submission channel, approvers, attestations, PHI/PII classification). State/program variability should be implemented as configuration (templates, companion guides, validations, submission windows, portal credentials) rather than branching logic in the core workflow.

The most “non-negotiable” federal drivers that should anchor your workflow timing and controls include:

Medicaid financial reporting via CMS-64 (quarterly) and CMS-37 (quarterly estimate) submitted through MBES/CBES, with CMS-64 generally due within ~30 days after quarter end and CMS-37 due on fixed quarterly dates. 
Medicaid T‑MSIS monthly submissions with formal data quality compliance escalation (including corrective action plan expectations) and upcoming file layout version transitions that force versioning and parallel-run strategies. 
Medicare Advantage risk adjustment data deadlines in regulation (with September/March annual deadlines and a final post–payment-year deadline framework), which drives encounter/RAPS cadence and late-submission governance. 
Medicare Part D PDE timeliness rules (30-day initial; 90-day adjustment/deletion; 90-day rejected-resolution; with a 7-day rule for selected drugs), which forces “rejection remediation” SLAs into the core workflow rather than treating resubmissions as ad hoc. 
Exchange (ACA) risk adjustment EDGE data deadline (April 30 following benefit year in HHS-operated states, with explicit limits on post-deadline corrections), which requires strong cutover controls, pre-deadline monitoring, and evidence-grade audit trails. 
What follows is an analytical blueprint that covers: requirements and timelines; data formats/validations/transmission; approval routing and responsibilities; rejection/resubmission patterns; SLAs/audit/compliance; configuration/versioning/testing; security/HIPAA; monitoring KPIs; plus the specific deliverables you requested (gap-analysis inputs, recommended diagrams, state-variation checklist, risks/mitigations, and primary sources).

Federal requirements and timelines that drive the workflow
This section focuses on workflow-driving federal obligations (deadlines, submission channels, and compliance mechanisms). It is not an exhaustive catalog of every possible report a plan/provider might file.

Medicaid
Quarterly financial reporting (CMS-64 / CMS-37) via MBES/CBES. States submit quarterly financial data using MBES/CBES (web-based submission) for CMS-64 (expenditures) and CMS-37 (budget estimates), which CMS uses to compute and authorize federal financial participation (FFP). 

CMS describes CMS‑64 as a quarterly submission where states certify reported expenditures as actual, allowable expenditures; CMS guidance commonly states submission occurs within ~30 days after quarter end. 

CMS-37 is a quarterly budget report with fixed quarterly due dates (Nov 15, Feb 15, May 15, Aug 15) and supports grant award authorization; states can submit revisions when needed (with justification and recertification). 

Medicaid managed care reporting to CMS (state-driven, federally defined). CMS collects certain Medicaid/CHIP managed care reports through the Medicaid Data Collection Tool (MDCT) Managed Care Reporting portal. For example, the Managed Care Program Annual Report (MCPAR) is required under 42 CFR 438.66(e) and is due no later than 180 days after each contract year. 

This matters for workflow design because it introduces an annual, web-portal-oriented submission pattern that differs from X12 EDI-style acknowledgments.

T‑MSIS monthly data submission and data quality compliance. CMS positions T‑MSIS as the standardized national Medicaid/CHIP enrollment/eligibility/claims data set submitted monthly by states, emphasizing completeness, accuracy, format compliance, and timeliness. 

The May 28, 2025 State Health Official letter (SHO #25-002) clarifies that T‑MSIS reporting compliance is tied to federal authorities and that T‑MSIS data must be: (a) received in the required format, (b) complete/timely/accurate, and (c) submitted without deleting/degrading historical submissions. 

The same letter describes the data-quality escalation pattern: if a state misses quality targets for two consecutive months, CMS notifies; after two additional consecutive months, CMS initiates a compliance/reapproval process and requests a corrective action plan within 30 days. 

It also signals version-driven change control: CMS expects a future T‑MSIS file layout version transition, with an implementation requirement target and planned de-support of older versions. 

Medicare
Medicare Advantage (MA) risk adjustment data deadlines (regulatory). Regulation defines risk adjustment data submission deadlines using a September/March cycle and describes a final submission deadline framework in the year following the payment year, after which late submissions are constrained (for example, overpayment corrections without adding diagnoses for additional payment). 

From a workflow standpoint, this creates (1) “model run inclusion” deadlines and (2) a post-deadline governance boundary that must be expressed in the state machine and audit trail.

MA encounter data submission and multi-stage acknowledgments (operational reality). CMS encounter submission processing for MA uses X12 837 structures and produces distinct feedback artifacts at different validation layers: TA1 for interchange envelope failures (generated only when syntax errors cause rejection), 999 acknowledgments for implementation/syntax errors at the transaction set level, and 277CA acknowledgments for claim/encounter-level status. 

The encounter processing guide also documents operational reporting SLAs: production EDPS processing status reports (e.g., MAO-001/MAO-002) are posted to an SFTP mailbox within ~5 business days of file receipt. 

Medicare Part D PDE timeliness (regulatory) and rejection-resolution deadlines. Medicare regulation requires Part D sponsors to submit initial PDE records within 30 days of claim receipt, submit adjustment/deletion PDEs within 90 days of discovery/notification, and resolve CMS-rejected PDEs within 90 days of rejection. A separate requirement applies to “selected drugs” requiring initial PDEs within 7 days. 

This is unusually explicit about rejected-record remediation timelines, which should directly shape your rejection workflow, ticket SLAs, and escalation paths.

Additional Medicare reporting programs (workflow implication more than catalog). CMS maintains other reporting regimes with portal-based submission windows and program-specific deadlines (for example, quality reporting programs), reinforcing the need for a workflow design that supports both (a) EDI acknowledgment patterns and (b) portal/template-based submissions without acks. 

Health Insurance Exchanges and ACA risk adjustment
Risk adjustment EDGE submission deadline (federal baseline) and no-after-deadline corrections. For risk adjustment covered plans in states where HHS operates risk adjustment, issuers must submit data by April 30 of the year following the benefit year (or next business day). 

Federal Register commentary reinforces that issuers remain responsible for completeness/accuracy by the deadline and that CMS does not permit submitting additional data or correcting already-submitted data after the applicable deadline—making the deadline a hard cutover in the workflow. 

CMS operational guidance (example benefit-year “quantity/quality” guidance) shows that CMS may also run interim checks and apply default charges if issuers fail to meet requirements, which creates a compelling need for continuous pre-deadline monitoring and early remediation. 

Enrollment (834) standards and FFE trading partner testing patterns. Under HIPAA, HHS adopted the ASC X12N 834 as the standard for enrollment/disenrollment transactions. 

For the Federally-facilitated Exchange (FFE) enrollment transaction, CMS’s companion guide describes a practical onboarding/testing flow: limited test files are downloaded via SFTP, the trading partner processes them through validation and returns acknowledgments; successful confirmation results in approval for production. 

Exchange privacy/security obligations (workflow-driving controls). Exchange regulations require privacy/security standards for PII, including secure electronic interfaces for electronic sharing and periodic assessment and updating of security controls—these become non-functional requirements that must be baked into workflow controls and audit evidence. 

Cross-program timeline and submission driver summary
Program area	Primary “reporting” artifact (examples)	Cadence / deadline anchor	Submission channel pattern	Workflow-critical implication
Medicaid financial	CMS‑64 (expenditures), CMS‑37 (budget estimate)	CMS‑64 generally within ~30 days after quarter end; CMS‑37 due on fixed quarterly dates 
MBES/CBES web system 
Needs attestation/evidence of “actual expenditures” and documentation readiness 
Medicaid data	T‑MSIS monthly files, DQ measures	Monthly; compliance escalation after consecutive failures; version cutovers 
Structured file submission + CMS DQ tooling	State machine must include “DQ failure → CAP → compliance action” loop 
Medicare MA risk adj	Encounter/RAPS risk adj data	September/March deadlines + final deadline governance 
EDI-style batch submission + SFTP mailbox reports 
Must track multi-stage acknowledgments and post-deadline constraints 
Medicare Part D	PDE records	30-day initial; 90-day adj/delete; 90-day rejected resolution; 7-day selected drugs 
Front-end system submissions (program-specific)	Rejection remediation SLAs are regulatory and must be enforced 
Exchanges (ACA RA)	EDGE claims/enrollment data for RA	April 30 following benefit year; no post-deadline corrections 
EDGE server ecosystem + CMS protocols/guidance	Deadline is a hard “finalization gate”; pre-deadline QA must be continuous 
Exchanges enrollment	834 enrollment transactions	Ongoing; depends on enrollment events	SFTP + acknowledgment transactions (FFE pattern) 
Requires trading partner testing/certification and validation gates 

Data elements, formats, validations, and transmission patterns
A multi-state regulatory reporting “engine” typically needs to support three payload families simultaneously:

HIPAA administrative transaction standards (X12 + NCPDP),
program-specific flat files / templates / record layouts (often CSV + “SAS read-in” type deliverables or portal forms), and
program-specific security/privacy frameworks that constrain handling and evidence (HIPAA, Exchange privacy rules, MARS‑E).
Standards and formats you should treat as first-class citizens
X12 transactions adopted under HIPAA (baseline interoperability). Federal regulation adopts standards for core transactions that show up across Medicaid managed care, Medicare, and Exchange operations, including:

837 claims / equivalent encounter information (institutional/professional/dental). 
834 enrollment and disenrollment. 
820 premium payments. 
835 remittance advice / EFT & ERA linkage. 
270/271 eligibility inquiry/response. 
Because these are adopted standards, your workflow must manage versioning (TR3 versions) and companion-guide deltas; the eCFR itself shows that adopted standards are periodically updated over time, which is a strong signal for formal version lifecycle management in your design. 

Medicare Advantage encounter data (X12-based with CMS-specific edits and reports). CMS describes encounter data submissions using X12 837 formats and layered processing (front-end edits then EDPS), with distinct acknowledgment types and error-resolution guidance. 

Medicare Part D PDE (program-specific record layouts and timeliness). CMS collects PDE data as a condition of payment and publishes PDE instructions; regardless of the file syntax, the workflow must enforce the regulatory timeliness rules and track “rejected → resolved” cycles within 90 days. 

Exchange risk adjustment EDGE data (claims/enrollment data on issuer EDGE servers). CMS describes EDGE data collection (enrollee-level masked enrollment and claims data) and federal policy anchors for annual datasets derived from EDGE submissions, indicating the data’s breadth and sensitivity. 

Validation layers and acknowledgment-driven workflow gates
Your workflow should explicitly implement (or accommodate) the following validation layers, because regulators and intermediaries often treat them as independent acceptance checkpoints:

Transport / connectivity validation: SFTP connectivity, mailbox access, transmission success, encryption-at-rest/in-transit controls. (FFE testing explicitly uses SFTP download/upload patterns; EDPS-related reports are posted to SFTP mailboxes.) 
Interchange/envelope validation: X12 ISA/IEA (interchange) and GS/GE (functional group) structure checks. In the MA encounter pipeline, TA1 is generated only when interchange syntax errors cause rejection. 
Implementation/syntax validation: transaction set (ST/SE) and implementation guide compliance; 999 acknowledgments articulate accepted vs rejected transaction sets and provide segment/data-element error context. 
Record-level business rule validation: claim/encounter-level status codes (e.g., 277CA accepted reason codes and record identifiers), plus program-specific edit modules. 
Downstream analytic / data quality validation: post-submission data quality scoring (e.g., T‑MSIS OBA measures; Exchange risk adjustment quantity/quality checks) that can trigger compliance actions even when files were “technically accepted.” 
Formats and transmission method comparison table
Format / modality	Where it commonly appears (Medicaid/Medicare/Exchange examples)	Typical validation feedback	Common transmission methods	Design implications
X12 EDI (e.g., 837/834/835/820/270-271)	Enrollment (834), claims/encounters (837), remits (835), premium pay (820) 
TA1 (envelope), 999 (syntax/IG), 277CA (claim-level) patterns are common in encounter pipelines 
SFTP / MFT, sometimes portal-mediated; FFE 834 testing explicitly uses SFTP 
State machine must support partial acceptance and multi-ack correlation by control numbers / trace IDs
Flat files (fixed-width)	Part D PDE is often handled as program-specific layouts; timeliness is regulatory 
Front-end edits/rejections may be record-based; resolution deadlines matter 
Program-specific CMS front-end systems (varies)	Workflow must track claim-received date vs submission date and enforce timeliness SLAs 
CSV / table layouts + SAS read-ins	Part C/D reporting requirements LDS files use CSV blocks and technical specs 
Often portal validation + later “data validation” review	Secure upload portals / file exchange	Strong governance on schema versions and “contract year” templates 
Web portal forms / Excel workbooks	Medicaid managed care annual report collected via MDCT web forms aligned to workbook fields 
Inline portal validations + CMS review	Web portal, email (sometimes), or state portal	Workflow must store “submission evidence” (screenshots/export receipts) and handle portal downtime contingencies
XML / JSON payloads	Exchange and quality programs often publish templates; example: quality submission ecosystems show template-driven submissions	Schema validation + business rules	API or secure upload (program-specific)	Build adapter layer that supports schema-driven validation and version diffs

Reference workflow design for multi-state regulatory reporting
This section provides a program-agnostic blueprint you can apply whether the target is a state Medicaid agency, CMS, an Exchange entity, or a CMS contractor mailbox.

Core workflow phases (end-to-end)
A comprehensive workflow should treat every submission as a Regulatory Package with these phases:

Package initiation (intake). Capture report identity and metadata: program (Medicaid/Medicare/Exchange), jurisdiction/state, reporting period, report type (financial, encounter, enrollment, managed care annual report, risk adjustment), data classification (PHI/PII), required approvals/attestation, and submission window. (The same report type will often behave differently by state—so the “state adapter” must be selected here.)

Package assembly (data build). Generate outputs (X12/CSV/flat file/template/portal entries) from validated staging data, with deterministic build logs and reproducible outputs (hashes).

Pre-submission validation (internal). Run validations aligned to the expected external checks: schema/TR3 validation, code-set checks, referential integrity, timeliness windows (PDE rules; EDGE deadlines), and “hard stop” checks for missing mandatory elements.

Approval and attestation. Route for internal approvals and required attestations. For financial submissions, explicitly store evidence that documentation exists and the submission represents actual expenditures (CMS-64 context) before certification. 

Submission execution (transport). Push to the channel (SFTP, portal). Capture transmission evidence: system logs, file hashes, mailbox receipts, timestamps.

External acknowledgment ingestion (technical acceptance). Ingest TA1/999/277CA-like artifacts (where applicable) and map them to file/control numbers and to record-level entities. 

External disposition and post-submission reconciliation (business acceptance). Determine the regulator’s disposition: accepted, returned, default charge assessed, or compliance action triggered. For programs that have later quality scoring (T‑MSIS, EDGE quantity/quality), keep the package “open” until the downstream disposition is final. 

Mermaid state machine for submission lifecycle
build requested

internal validation fail

build complete

remediation complete

submit for approval

approver rejects

all approvals complete

revise package

transmit (SFTP/portal/API)

awaiting external response

transport/envelope/syntax failure

all technical acks passed

fix + rebuild + resubmit

downstream processing/QA

regulator returns/flags issues

accepted / finalized

missed deadline/quality threshold

remediate + resubmit (within window)

document + appeal path if allowed

Draft

Data_Build_In_Progress

Precheck_Failed

Ready_For_Internal_Review

In_Approval_Routing

Rejected_Internal

Approved_Internal

Submitted_To_Regulator

Ack_Pending

Tech_Rejected

Tech_Accepted

Business_Review_Pending

Returned_For_Correction

Accepted_Final

Default_or_Penalty

Closed_Noncompliant

Closed_Compliant



Show code
This state machine is intentionally generic but aligns with real regulatory behaviors: multi-stage technical acknowledgments (TA1/999/277CA), post-acceptance data quality programs (T‑MSIS OBA; EDGE quantity/quality), and penalty/default outcomes when deadlines/quality requirements are missed. 

Mermaid approval routing flow
mermaid
Copy
flowchart TD
  A[Package Ready for Review] --> B{Report Type / Program}
  B -->|Financial (e.g., CMS-64/CMS-37)| C[Finance Owner Review]
  B -->|Encounter/Claims/RA Data| D[Data Steward Review]
  B -->|Enrollment / 834 / Eligibility| E[Enrollment Ops Review]
  B -->|Portal Workbook/Annual Report| F[Regulatory Reporting Lead Review]

  C --> G[Compliance Review]
  D --> G
  E --> G
  F --> G

  G --> H[Security/Privacy Check<br/>PHI/PII classification, minimum necessary]
  H --> I{Attestation required?}

  I -->|Yes| J[Authorized Signer Attestation]
  I -->|No| K[Proceed]

  J --> L[Submission Operator]
  K --> L

  L --> M[Transmit to Regulator]
  M --> N[Capture Evidence<br/>hash, timestamp, receipt]
Why this matters: some programs explicitly require certifications/attestations (CMS-64 involves certification of allowable expenditures; Exchange privacy rules require contracts and controls for non-Exchange entities handling PII), and the workflow should ensure those approvals and evidence are first-class artifacts, not “notes in an email.” 

Workflow companion diagrams you should create (recommended set)
Beyond the end-to-end swimlane you already started in FigJam, the diagrams that usually make implementations succeed (because they remove ambiguity) are:

Submission lifecycle state machine (above): this becomes the authoritative mapping for UI statuses, SLAs, and audit events.
Approval routing matrix (RACI-style): ties each report type to approvers and delegates (and defines what “approval” means).
Submission queue and batch orchestration diagram: shows concurrency, retries, cutoffs, dependency on acknowledgment ingestion, and “freeze windows” before deadlines (critical for April 30 EDGE and PDE timeliness). 
Acknowledgment correlation diagram: control numbers (ISA/GS/ST), trace IDs, and how you reconcile TA1/999/277CA to internal record IDs (especially for encounter/claims pipelines). 
State configuration model diagram: what is state-specific (templates, portals, companion guide deltas, code lists, deadlines, test vs prod endpoints) vs what is core.
Testing/certification pipeline diagram: test environments, trading partner onboarding, certification checklists, and production cutover steps (FFE 834 guide provides a concrete example of this pattern). 
Controls, auditability, and security for PHI/PII
Regulatory reporting workflows become audit findings when they cannot prove: who approved what, when, based on which data version, and what exactly was submitted.

HIPAA and security baseline requirements you must design into the workflow
Under the HIPAA Security Rule, covered entities and business associates must ensure the confidentiality, integrity, and availability of ePHI and protect against reasonably anticipated threats and impermissible uses/disclosures. 

Risk analysis is a required implementation specification and must assess risks/vulnerabilities to ePHI confidentiality, integrity, and availability. 

NIST’s HIPAA Security Rule implementation guidance (SP 800-66r2) is explicitly positioned as a cybersecurity resource guide for regulated entities and maps implementation activities to security controls—useful as your control framework backbone. 

For Medicare Advantage encounter processing, CMS documentation indicates EDPS processes PHI/PII elements such as beneficiary identifiers (including MBI), DOB, diagnosis codes, and other claim-associated data—reinforcing that encounter pipelines must be treated as high-sensitivity data flows. 

Exchange privacy and security requirements (often overlooked in “workflow” diagrams)
Exchange regulation requires privacy/security standards for PII, including creating/collecting/using/disclosing PII only as necessary; implementing safeguards; periodically assessing and updating security controls; and using secure electronic interfaces for electronic sharing. 

CMS’s MARS‑E framework is designed to operationalize these Exchange privacy/security obligations, mapping regulatory requirements to security and privacy controls. 

If you support Exchange-adjacent reporting (enrollment transactions, eligibility integrations, or risk adjustment data handling), your workflow should treat “non-Exchange entity” agreements and downstream binding obligations as required onboarding artifacts, not as optional paperwork. 

Control mapping table (what to enforce at each workflow step)
Workflow step	Control objective	What to log / retain	Source anchor
Intake & classification	Correct PHI/PII classification; minimum necessary	Data classification tag, access control policy applied	HIPAA security general rules; Exchange PII constraints 
Build & transform	Reproducibility and integrity	Input dataset version, transformation version, output hash	HIPAA integrity principle; NIST guidance for security programs 
Approval & attestation	Non-repudiation	Approver identity, timestamp, decision rationale, attestation document	Medicaid CMS‑64 certification and documentation expectations 
Transmission	Secure transfer	Protocol, endpoint, encryption evidence, transmission logs, receipt	FFE uses SFTP patterns; EDPS reports via SFTP mailbox 
Ack ingestion	Traceability	Correlation IDs (control numbers/trace IDs), ack files stored immutably	TA1/999/277CA acknowledgment behavior 
Post-submission monitoring	Compliance finality	Disposition status + evidence (accepted/returned/default)	EDGE deadline/no-corrections; T‑MSIS DQ compliance process 

State variation taxonomy and per-state research checklist
Because target states are unspecified, the most practical approach is to (1) standardize what you can federally, and (2) treat per-state differences as a prioritized research checklist and configuration backlog.

Common variation categories to prioritize across states
Even when the underlying standard is federal (e.g., X12 837/834), states frequently differ in operational implementation, companion-guide constraints, and enforcement patterns. This is reinforced by CMS’s own acknowledgement that state environments vary and that federal systems iteratively adjust layouts/specs to accommodate evolving needs. 

Additionally, CMS explicitly notes that states may have additional requirements (example: plans submitting encounter data may face state-specific requirements beyond CMS’s). 

Prioritized per-state research checklist (what to collect before you operationalize a state)
The checklist below is ordered by “will break your submissions first” priority.

Priority	Variation item to research per state	Why it matters	Typical evidence artifact
Highest	Submission endpoints & credentials (SFTP host, portal URL, mailbox naming, IP allowlists, MFA rules)	You can’t submit if you can’t connect; credential lead times drive onboarding schedule	State onboarding runbook, connectivity test proof
Highest	Submission calendar (cutoff times, timezone assumptions, grace periods, blackout windows)	Deadlines can be hard cutovers (e.g., April 30 EDGE); state portals may also enforce cutoffs	State calendar, CMS notices if federal
Highest	Companion guides / implementation constraints (X12 loop usage, required segments, allowed code values, state-assigned IDs)	The X12 “standard” frequently becomes “standard + state rules”	State companion guide + validation rule list
High	Ack/feedback mechanism (TA1/999/277CA, portal dashboards, email notices, DQ scorecards)	Drives your automated ingestion and your remediation SLA model	Sample acknowledgment files / screenshots
High	Rejection taxonomy & resubmission rules (record vs file rejection, max retries, resub window)	Controls the “returned → resubmitted” loop and prevents infinite cycles	Rejection code list, resubmission policy
High	Testing/certification requirements (pre-prod testing, certification sign-off, file naming conventions)	Many programs require onboarding testing (FFE 834 shows this pattern) 
Certification checklist, test case results
Medium	Retention & audit expectations (how long to retain submitted files, supporting documentation requirements)	Needed for audit defense; financial reporting requires documentation readiness 
State retention policy, audit protocol references
Medium	State privacy/security overlay (state laws, contract clauses beyond HIPAA)	Can change access controls and vendor contracts	Contract templates, security addenda
Medium	Operational escalation paths (help desks, turnaround expectations, downtime process)	Directly affects SLA design	Contact matrix, escalation SOP
Lower (but real)	Format/version roadmaps (planned X12 version shifts; state portal upgrades)	Avoids surprises after you scale	State roadmap notices; federal CFR changes 

Gap analysis inputs, implementation risks, and recommended sources
You asked for a gap analysis “vs. the existing FigJam workflow” but noted you will supply artifacts later. Without those artifacts, I can’t score actual gaps; however, I can define (a) the artifact pack I need, and (b) the gap categories that most commonly show up when a first-pass workflow is compared to a production-grade regulatory operating model.

Artifacts needed for the gap analysis
To perform a rigorous gap analysis against your current FigJam workflow, I would need:

Current workflow artifacts: the FigJam board export (PDF/PNG) plus any linked subflows (approvals, submission, exception handling).
Report catalog: list of regulatory reports by program (Medicaid/Medicare/Exchange) and by state, with cadence, deadlines, and submission endpoints.
State list and state segmentation assumptions: which states are “must support” vs “future,” and whether each is FFE/SBM/SBM-FP relevant for Exchange flows.
Interface inventory: inbound and outbound feeds, including what produces X12 vs templates vs portal submissions; include current EDI translators/clearinghouses if used.
Validation rules and companion guides currently implemented: TR3 validator configuration, rule engine logic, code sets, and any state-specific overrides.
Ack ingestion capability: what is currently parsed/stored (TA1/999/277CA-like artifacts, portal receipts, DQ reports), and how reconciliation is done. 
Roles and access model: who can approve, who can submit, who can see PHI/PII; include existing RBAC and privileged access workflow. 
Audit/compliance expectations: retention policies, evidence requirements, internal audit findings (if any), and breach/incident handling expectations. 
Testing & certification history: what states/programs required testing, how certification was documented, and where test environments exist. 
Typical gap categories to evaluate (what most workflows miss)
When a workflow starts as a diagram, the gaps are usually predictable:

Missing acknowledgment ingestion and correlation: many workflows stop at “submitted” and don’t model TA1/999/277CA layers or record-level partial acceptance. 
No explicit “deadline gates” and freeze windows: especially dangerous for EDGE (April 30 hard deadline) and PDE timeliness requirements. 
Weak version/configuration management: ignoring that T‑MSIS file layouts change and older versions may be unsupported after a date; similarly, HIPAA standards evolve over time. 
Approvals not tied to evidence and attestation: approval is shown as a box, but without “what must be true” (documentation readiness for CMS-64; privacy/security checks for Exchange PII handling). 
Rejections treated as manual exception-handling only: instead of structured error types, automated triage, and SLA-based remediation (especially where rules mandate rejected-resolution timelines). 
Responsibilities and approval routing matrix (baseline RACI)
This table is a recommended “starter” matrix; you’ll tailor it per organization and per report type.

Activity	Data Engineering	Data Steward / QA	Compliance	Security/Privacy	Finance/Actuary	Authorized Signer	Submission Ops
Define report requirements & deadlines	R	A	C	C	C	I	I
Build dataset & transform	A	C	I	I	C	I	R
Internal validation (schema/business rules)	R	A	C	C	C	I	I
Review exceptions / remediation	R	A	C	C	C	I	I
Approve “ready to submit”	C	R	A	A (security gate)	A (financial/actuarial gate)	A (if attestation)	I
Transmit to regulator	I	I	I	I	I	I	A
Ingest external acknowledgments	R	A	C	I	I	I	R
Final disposition & audit package closeout	R	A	A	A	A	A	R

(R = Responsible, A = Accountable, C = Consulted, I = Informed.)

Rejection/error types and remediation flow patterns
A pragmatic error taxonomy that maps cleanly to automation and ownership generally looks like this:

Error class	Where detected	Example signals	Recommended remediation pattern
Transport/connectivity	At submission	SFTP failure, portal timeout	Automated retry with exponential backoff; if still failing, open incident and execute downtime SOP
Envelope/interchange	TA1 layer (X12)	TA1 generated only when interchange syntax errors cause rejection 
Fix envelope generator, regenerate file, resubmit; treat as “build failure” not “data correction”
Implementation/syntax	999 layer	999 indicates accepted vs rejected transaction sets and points to segment/element errors 
Route to EDI/translator owner; patch mapping; regression test; resubmit
Record/business rule	277CA or program edits	Claim-level accept/reject; accepted reason codes shown in 277CA examples 
Route to data steward/domain owner; fix source data/mapping; resubmit impacted records
Post-submission DQ compliance	Downstream scoring	T‑MSIS OBA measures; CMS escalation after consecutive failures 
Corrective action plan, prioritized remediation backlog, executive escalation
Deadline breach / no-correction boundary	Deadline rules	EDGE April 30 deadline and limits on post-deadline corrections 
Freeze gate; enforce cutover; document outcome; implement prevention via monitoring

Implementation risks and mitigation (prioritized)
Risk	Why it’s likely	Impact	Mitigation
Underestimating state variability	States differ in portals, companion guides, enforcement	Constant rework, missed deadlines	Configuration-driven design + per-state onboarding checklist + early sample file testing
Missing acknowledgment correlation	Multi-stage acks are easy to ignore in diagrams	“Submitted” treated as “done” when it’s not	Implement control-number/trace-ID correlation and store acks as immutable evidence 
Weak deadline governance	EDGE and PDE have hard deadlines/timeliness	Default charges, compliance action	Add deadline gates, freeze windows, escalation rules; monitor timeliness compliance 
Version drift (templates/specs)	T‑MSIS file layouts evolve; standards change	Sudden submission failures	Formal versioning, parallel-run, regression test suites; change advisory process 
Evidence gaps in audits	Approval without proof/retention	Audit findings, repayment risk	Evidence package per submission: inputs, approvals, hashes, receipts, acks, final disposition
PHI/PII mishandling	Data is sensitive; Exchange adds PII rules	Breach risk, penalties	HIPAA risk analysis, encryption, least privilege, strong logging; align with MARS‑E for Exchange contexts 

Recommended primary/official sources to consult
For ongoing implementation (and per-state research), prioritize these types of sources; the citations below are examples of the kinds of documents that should be treated as authoritative:

Centers for Medicare & Medicaid Services program pages for MBES/CBES, CMS-37/CMS-64, Medicaid managed care reporting, Medicare encounter/Part D guidance, and Exchange risk adjustment guidance. 
U.S. Department of Health & Human Services Guidance Portal and official memos for program compliance clarifications (e.g., T‑MSIS SHO letters). 
Electronic Code of Federal Regulations (eCFR) for binding deadlines and standards: Exchange risk adjustment deadline (45 CFR 153.730), Exchange privacy/security (45 CFR 155.260/155.280), HIPAA transaction standards (45 CFR Part 162), MA risk adjustment deadlines (42 CFR 422.310), PDE timeliness (42 CFR 423.325). 
National Institute of Standards and Technology HIPAA Security Rule implementation guidance (SP 800-66r2) for operational control design and mappings. 
Official Exchange security/privacy frameworks (MARS‑E) and related CMS documentation for Marketplace/Exchange environments. 
Official CMS transaction companion guides and onboarding/testing guides (e.g., FFE 834 companion guide; MA encounter submission processing guide for acknowledgment patterns). 
Standards organizations referenced by regulation (e.g., ASC X12 for transaction standards; National Council for Prescription Drug Programs for pharmacy transactions), plus the regulatory “availability of implementation specifications” references. 
