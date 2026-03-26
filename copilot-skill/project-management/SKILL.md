Name: Project Management

Short description:
- Operational playbook for running projects in this repo: planning, tracking, releases, and cross-team coordination.

When to use:
- For scoping new initiatives, writing milestones, defining acceptance criteria, and coordinating releases and handoffs.

Expected outcomes:
- A concise project brief with goals, milestones, owners, risks, and success criteria.
- A rollout plan with checkpoints, required artifacts (PRs, runbooks, tests), and QA signoffs.

Step-by-step process:
1. Problem statement: short description and measurable success criteria.
2. Stakeholders & owners: list team leads and point-of-contact for each area (frontend, backend, DB, security, ops).
3. Deliverables: minimal viable set of artifacts (design, API contract, tests, migration plan).
4. Timeline & milestones: kickoff, mid-review, freeze, release, post-release review.
5. Risks & mitigations: list top 3 risks and proposed mitigations.
6. Validation & acceptance: define who signs off and required evidence (tests, audits, performance checks).

Decision points & guidance:
- Scope changes: require an explicit change request and updated milestones.
- Rollout gating: require security signoff for secrets/permissions, DB migration plan for schema changes.

Quality criteria / completion checks:
- Acceptance criteria satisfied and verified by SMEs.
- All required PRs merged and CI green.
- Rollout runbook published in `docs/` or `scripts/` as appropriate.

Review checklist to include in a project PR or RFC:
- Goals and success metrics
- Stakeholders and owners
- Milestones and timeline
- Risks and mitigations
- Acceptance criteria and validation plan

Example prompts:
- "Draft a 6-week project brief for migrating runtime to Databricks with owners and key milestones."
- "Create a release checklist for feature X including QA, security, and DB migration steps."

Primary file paths:
- `docs/`, `scripts/`, `.github/` (workflows), `AGENTS.md`

Invocations / agents:
- `Help Program Architect` for documentation planning; `Regulatory Reporting Specialist` for workflow validation.

Owners:
- Lead: @team-pm
- SME: @pm-sme
- Writer: @pm-docs

Contribution rules:
- Project briefs and runbooks live in `docs/` or `copilot-skill/project-management/` and are proposed via PR with label `project`.

Maintenance cadence:
- Review after project completion and during major planning cycles (quarterly planning).

Related links:
- `PROTOTYPE_TO_FULL_APP_CONVERSION_PLAN.md`, `AGENTS.md`, `app.yaml`.
