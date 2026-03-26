Name: Python

Short description:
- Backend (Python) conventions, services, repositories, and testing guidance.

When to use:
- Writing services, unit tests, backend API handlers, or repository-layer SQL access.

Example prompts:
- "How should I structure a new service in `backend/app/services/`?"
- "Write a unit test for this command handler following repo conventions."

Primary file paths:
- `backend/app/`, `backend/tests/`, `requirements.txt`

Invocations / agents:
- `Explore` for code search; `Verification and Accessibility Lead` for test and coverage guidance.

Owners:
- Lead: @team-backend
- SME: @backend-sme
- Writer: @backend-docs

Contribution rules:
- New backend logic must include unit tests and a brief migration note for schema or contract changes.

Maintenance cadence:
- Review during backend release cycles and after dependency upgrades.

Related links:
- backend/README (if present), tests/ directory.
