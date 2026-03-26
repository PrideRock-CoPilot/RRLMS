"""
Breadcrumbs: scripts > generate security threat model
Purpose: Regenerate the repository-grounded security threat model used by the certification docs.
Public contract: Writes docs/security/repo-threat-model.md.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class ThreatEntry:
    threat_id: str
    asset: str
    trust_boundary: str
    abuse_path: str
    current_mitigations: str
    automated_evidence: str
    owner: str
    residual_gap: str


THREATS: tuple[ThreatEntry, ...] = (
    ThreatEntry(
        threat_id="TM-01",
        asset="Protected submission data and approval state",
        trust_boundary="Databricks identity -> FastAPI route authorization -> repository reads",
        abuse_path="Anonymous or wrong-role actor reaches protected APIs through mis-scoped route guards or forwarded-header trust errors.",
        current_mitigations="Closed-by-default access checks, review-link authorization, scoped role assignments, local security suites 01 and 03.",
        automated_evidence="backend/tests/test_security_remediation.py, backend/tests/test_review_links_authz.py, testing/security suite 01-auth-authz, testing/security suite 03-access-control, tests/e2e/shell-navigation.spec.ts",
        owner="Sparse ownership; current git history indicates a single primary maintainer.",
        residual_gap="Hosted lane still depends on manual Databricks sign-in and should keep growing pre-auth leakage checks.",
    ),
    ThreatEntry(
        threat_id="TM-02",
        asset="Review links and approval actions",
        trust_boundary="Email-delivered token -> review-link resolver -> approval assignment authorization",
        abuse_path="Wrong actor reuses a review token or guesses workflow URLs to approve another user’s assignment.",
        current_mitigations="Review-link token lookup returns not-found for wrong actors; action access goes through assignment authorization checks.",
        automated_evidence="backend/tests/test_review_links_authz.py, backend/tests/test_authorization_access.py, tests/e2e/submission-workflow.spec.ts",
        owner="Sparse ownership; current git history indicates a single primary maintainer.",
        residual_gap="Need continued workflow coverage for deny/request-clarification paths in hosted mode.",
    ),
    ThreatEntry(
        threat_id="TM-03",
        asset="Configuration, role scopes, user agreements, and notification rules",
        trust_boundary="Admin UI -> config APIs -> repository mutations -> audit log",
        abuse_path="Non-admin users mutate configuration or admins change critical config without auditable evidence.",
        current_mitigations="Admin-only config routes, append-only audit expectations, workflow/admin Playwright coverage.",
        automated_evidence="backend/tests/test_security_remediation.py, testing/security suite 06-audit-logging, tests/e2e/admin-config.spec.ts",
        owner="Sparse ownership; current git history indicates a single primary maintainer.",
        residual_gap="Need continued manual review of high-impact config changes in production because technical tests do not replace change-management controls.",
    ),
    ThreatEntry(
        threat_id="TM-04",
        asset="Export files, artifact links, and browser-delivered content",
        trust_boundary="API response shaping -> browser download/open flows -> third-party storage links",
        abuse_path="Unsafe URLs, over-broad export access, or formula injection leak PHI/PII outside intended owners.",
        current_mitigations="Unsafe URL validation, owner-or-admin export checks, formula neutralization for tabular exports.",
        automated_evidence="backend/tests/test_security_remediation.py, testing/security suite 05-data-protection, tests/e2e/audit-approval-history.spec.ts, tests/e2e/submission-workflow.spec.ts",
        owner="Sparse ownership; current git history indicates a single primary maintainer.",
        residual_gap="Artifact destinations are still external links; production storage hardening and retention controls remain an operational concern.",
    ),
    ThreatEntry(
        threat_id="TM-05",
        asset="Transport and browser security posture",
        trust_boundary="Public internet -> Databricks app edge -> browser shell",
        abuse_path="Missing HSTS, permissive headers, or disclosure-heavy error surfaces expose the app to downgrade, clickjacking, or data leakage.",
        current_mitigations="Header-focused edge suites, Databricks hosted Playwright route review, no separate app-local sign-in.",
        automated_evidence="testing/security suite 02-api-headers, testing/security suite 08-error-handling, testing/security suite 09-transport-security, tests/databricks-e2e/",
        owner="Sparse ownership; current git history indicates a single primary maintainer.",
        residual_gap="Hosted transport checks rely on deployed configuration and should be rerun for each environment.",
    ),
    ThreatEntry(
        threat_id="TM-06",
        asset="Audit trail integrity",
        trust_boundary="Route/service mutations -> audit writer -> persistent history -> admin review exports",
        abuse_path="Security-sensitive actions occur without immutable audit evidence or audit records become mutable/deletable.",
        current_mitigations="Append-only audit expectations, audit endpoint authorization, export/audit workflow assertions.",
        automated_evidence="testing/security suite 06-audit-logging, backend/tests/test_security_remediation.py, tests/e2e/audit-approval-history.spec.ts",
        owner="Sparse ownership; current git history indicates a single primary maintainer.",
        residual_gap="Operational log retention, backup, and investigator access controls still require manual evidence outside the repo.",
    ),
    ThreatEntry(
        threat_id="TM-07",
        asset="Dependency and supply-chain integrity",
        trust_boundary="Package manifests -> local build/test runtime -> Databricks deployment bundle",
        abuse_path="Critical CVEs or accidental drift in lockfiles introduce exploitable components into a PHI-adjacent system.",
        current_mitigations="Dependency audit suite, pinned Python requirements, package-lock enforcement, manual repo verification commands.",
        automated_evidence="testing/security suite 10-dependency-audit, npm audit, pip audit",
        owner="Sparse ownership; current git history indicates a single primary maintainer.",
        residual_gap="Dependency review is still a point-in-time scan and must be rerun as packages or base images change.",
    ),
    ThreatEntry(
        threat_id="TM-08",
        asset="Operational performance for access, startup, catalog, and approvals",
        trust_boundary="Browser startup -> API fan-out -> Databricks SQL connector -> SQL warehouse",
        abuse_path="Slow requests hide broken workflows, encourage retries, and create unsafe operator workarounds during filing or approval windows.",
        current_mitigations="k6 load lane, Databricks slow-log review, explicit hotspot targets for /api/health, /api/me/access, /api/dashboard, /api/catalog, /api/approvals/pending, and /api/config.",
        automated_evidence="tests/load/, scripts/summarize_slow_logs.py, hosted Playwright logs",
        owner="Sparse ownership; current git history indicates a single primary maintainer.",
        residual_gap="Performance thresholds must keep tightening as the Databricks deployment evolves; current evidence is operational, not preventative.",
    ),
)


def build_markdown() -> str:
    header = """# RRLMS Repository Threat Model

This document is repo-grounded. It ties the current codebase and certification program to concrete assets, trust boundaries, abuse paths, mitigations, and evidence sources.

- Scope: `backend/app/`, `src/`, `tests/`, `testing/security/`, Databricks-hosted deployment behavior
- Authentication source: Databricks-managed identity only
- Primary evidence lanes: policy, edge, workflow, dependency, performance
- Ownership assumption: sparse until proven otherwise; the current git history shows a single dominant maintainer and no committed `CODEOWNERS`

## Core assets

- submission data, report definitions, approval assignments, audit history, exports, configuration, and Databricks deployment posture

## Trust boundaries

1. Browser -> Databricks auth -> deployed app shell
2. Frontend shell -> FastAPI routes
3. Route layer -> services -> repositories
4. Application -> Databricks SQL / SQLite development backend
5. External review links / storage URLs -> authenticated user sessions

## Threats
"""

    rows = []
    for threat in THREATS:
        rows.append(
            f"""### {threat.threat_id} — {threat.asset}

- Trust boundary: {threat.trust_boundary}
- Abuse path: {threat.abuse_path}
- Current mitigations: {threat.current_mitigations}
- Automated evidence: {threat.automated_evidence}
- Owner: {threat.owner}
- Residual gap: {threat.residual_gap}
"""
        )

    footer = """
## How to use this document

- Use this threat list to drive missing automated tests before adding new features in these trust boundaries.
- Link new controls in `docs/security/control-threat-evidence-map.md` back to the relevant `TM-*` ids.
- Do not treat this file as a substitute for incident response, access review, vendor review, or risk-acceptance records.
"""
    return header + "\n".join(rows) + footer


def main() -> None:
    output_path = Path("docs/security/repo-threat-model.md")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(build_markdown(), encoding="utf-8")
    print(f"Wrote {output_path}")


if __name__ == "__main__":
    main()
