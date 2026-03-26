# RRLMS Security Ownership Map

This report is derived from `git shortlog` across security-sensitive areas. It is a maintainer-risk view, not an approval authority list.

- Ownership assumption: sparse until proven otherwise
- Current signal: no committed `CODEOWNERS`; security-sensitive areas are effectively concentrated

## Area summary

| Area | Primary owner | Distinct authors | Bus factor (50%) | Risk |
|---|---|---:|---:|---|
| Backend authorization and review links | pliekhus2-netizen <pliekhus2@gmail.com> | 1 | 1 | HIGH |
| Config and admin mutation surfaces | pliekhus2-netizen <pliekhus2@gmail.com> | 1 | 1 | HIGH |
| Workflow and approval experience | pliekhus2-netizen <pliekhus2@gmail.com> | 1 | 1 | HIGH |
| Certification tooling and hosted evidence | pliekhus2-netizen <pliekhus2@gmail.com> | 1 | 1 | HIGH |

## Detailed ownership

### Backend authorization and review links

- Primary owner signal: pliekhus2-netizen <pliekhus2@gmail.com>
- Distinct authors: 1
- Bus factor (50 percent commit share): 1
- Risk: HIGH
- Why it matters: Protects access control, actor identity, and review-token boundaries.
- Paths: backend/app/lib/auth.py, backend/app/lib/auth_identity.py, backend/app/services/authorization_access.py, backend/app/services/review_link_service.py, backend/tests/test_review_links_authz.py

| Author | Commits |
|---|---:|
| pliekhus2-netizen <pliekhus2@gmail.com> | 2 |

### Config and admin mutation surfaces

- Primary owner signal: pliekhus2-netizen <pliekhus2@gmail.com>
- Distinct authors: 1
- Bus factor (50 percent commit share): 1
- Risk: HIGH
- Why it matters: Covers privileged settings and workflow-impacting configuration changes.
- Paths: backend/app/api/config_routes.py, backend/app/services/admin_service.py, src/app/pages/AdminConfig.tsx, tests/e2e/admin-config.spec.ts

| Author | Commits |
|---|---:|
| pliekhus2-netizen <pliekhus2@gmail.com> | 4 |

### Workflow and approval experience

- Primary owner signal: pliekhus2-netizen <pliekhus2@gmail.com>
- Distinct authors: 1
- Bus factor (50 percent commit share): 1
- Risk: HIGH
- Why it matters: Covers the primary regulated workflow path for submissions and approvals.
- Paths: backend/app/services/submission_service.py, backend/app/services/approval_runtime_service.py, src/app/pages/ApprovalInbox.tsx, src/app/pages/SubmissionDetail.tsx, tests/e2e/submission-workflow.spec.ts

| Author | Commits |
|---|---:|
| pliekhus2-netizen <pliekhus2@gmail.com> | 3 |

### Certification tooling and hosted evidence

- Primary owner signal: pliekhus2-netizen <pliekhus2@gmail.com>
- Distinct authors: 1
- Bus factor (50 percent commit share): 1
- Risk: HIGH
- Why it matters: Controls how evidence is produced, reviewed, and retained.
- Paths: testing/security, tests/databricks-e2e, tests/load, docs/security, docs/testing

| Author | Commits |
|---|---:|
| pliekhus2-netizen <pliekhus2@gmail.com> | 2 |

## Readout

- If a control family shows one effective owner, treat that area as high risk for review latency and institutional knowledge loss.
- Add explicit owners in process docs or CODEOWNERS before claiming stable operational ownership.
