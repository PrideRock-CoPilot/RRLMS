"""
Breadcrumbs: scripts > generate security ownership map
Purpose: Regenerate a lightweight security ownership and bus-factor report from git history.
Public contract: Writes docs/security/security-ownership-map.md and output/security-certification/ownership/latest.json.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import json
import subprocess


@dataclass(frozen=True)
class OwnershipArea:
    name: str
    paths: tuple[str, ...]
    rationale: str


AREAS: tuple[OwnershipArea, ...] = (
    OwnershipArea(
        name="Backend authorization and review links",
        paths=(
            "backend/app/lib/auth.py",
            "backend/app/lib/auth_identity.py",
            "backend/app/services/authorization_access.py",
            "backend/app/services/review_link_service.py",
            "backend/tests/test_review_links_authz.py",
        ),
        rationale="Protects access control, actor identity, and review-token boundaries.",
    ),
    OwnershipArea(
        name="Config and admin mutation surfaces",
        paths=(
            "backend/app/api/config_routes.py",
            "backend/app/services/admin_service.py",
            "src/app/pages/AdminConfig.tsx",
            "tests/e2e/admin-config.spec.ts",
        ),
        rationale="Covers privileged settings and workflow-impacting configuration changes.",
    ),
    OwnershipArea(
        name="Workflow and approval experience",
        paths=(
            "backend/app/services/submission_service.py",
            "backend/app/services/approval_runtime_service.py",
            "src/app/pages/ApprovalInbox.tsx",
            "src/app/pages/SubmissionDetail.tsx",
            "tests/e2e/submission-workflow.spec.ts",
        ),
        rationale="Covers the primary regulated workflow path for submissions and approvals.",
    ),
    OwnershipArea(
        name="Certification tooling and hosted evidence",
        paths=(
            "testing/security",
            "tests/databricks-e2e",
            "tests/load",
            "docs/security",
            "docs/testing",
        ),
        rationale="Controls how evidence is produced, reviewed, and retained.",
    ),
)


def run_shortlog(paths: tuple[str, ...]) -> list[dict[str, object]]:
    command = ["git", "shortlog", "-sne", "HEAD", "--", *paths]
    result = subprocess.run(
        command,
        check=False,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    lines = [line.strip() for line in result.stdout.splitlines() if line.strip()]
    entries: list[dict[str, object]] = []
    for line in lines:
        parts = line.split("\t", 1)
        if len(parts) != 2:
            continue
        commits_raw, author_raw = parts
        try:
            commits = int(commits_raw.strip())
        except ValueError:
            continue
        entries.append({"author": author_raw.strip(), "commits": commits})
    return entries


def bus_factor(entries: list[dict[str, object]]) -> int:
    if not entries:
        return 0
    total_commits = sum(int(entry["commits"]) for entry in entries)
    running = 0
    factor = 0
    for entry in entries:
        running += int(entry["commits"])
        factor += 1
        if running >= total_commits / 2:
            return factor
    return factor


def build_area_records() -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for area in AREAS:
        authors = run_shortlog(area.paths)
        records.append(
            {
                "name": area.name,
                "paths": list(area.paths),
                "rationale": area.rationale,
                "authors": authors,
                "distinct_authors": len(authors),
                "primary_owner": authors[0]["author"] if authors else "Unassigned",
                "bus_factor_50_percent": bus_factor(authors),
                "risk": "high" if len(authors) <= 1 else "medium",
            }
        )
    return records


def build_markdown(records: list[dict[str, object]]) -> str:
    lines = [
        "# RRLMS Security Ownership Map",
        "",
        "This report is derived from `git shortlog` across security-sensitive areas. It is a maintainer-risk view, not an approval authority list.",
        "",
        "- Ownership assumption: sparse until proven otherwise",
        "- Current signal: no committed `CODEOWNERS`; security-sensitive areas are effectively concentrated",
        "",
        "## Area summary",
        "",
        "| Area | Primary owner | Distinct authors | Bus factor (50%) | Risk |",
        "|---|---|---:|---:|---|",
    ]
    for record in records:
        lines.append(
            f"| {record['name']} | {record['primary_owner']} | {record['distinct_authors']} | {record['bus_factor_50_percent']} | {record['risk'].upper()} |"
        )

    lines.extend(
        [
            "",
            "## Detailed ownership",
            "",
        ]
    )

    for record in records:
        lines.extend(
            [
                f"### {record['name']}",
                "",
                f"- Primary owner signal: {record['primary_owner']}",
                f"- Distinct authors: {record['distinct_authors']}",
                f"- Bus factor (50 percent commit share): {record['bus_factor_50_percent']}",
                f"- Risk: {record['risk'].upper()}",
                f"- Why it matters: {record['rationale']}",
                f"- Paths: {', '.join(record['paths'])}",
                "",
            ]
        )
        if record["authors"]:
            lines.append("| Author | Commits |")
            lines.append("|---|---:|")
            for author_entry in record["authors"]:
                lines.append(f"| {author_entry['author']} | {author_entry['commits']} |")
            lines.append("")
        else:
            lines.append("- No git history found for these paths.\n")

    lines.extend(
        [
            "## Readout",
            "",
            "- If a control family shows one effective owner, treat that area as high risk for review latency and institutional knowledge loss.",
            "- Add explicit owners in process docs or CODEOWNERS before claiming stable operational ownership.",
        ]
    )
    return "\n".join(lines) + "\n"


def main() -> None:
    records = build_area_records()

    docs_path = Path("docs/security/security-ownership-map.md")
    docs_path.parent.mkdir(parents=True, exist_ok=True)
    docs_path.write_text(build_markdown(records), encoding="utf-8")

    json_path = Path("output/security-certification/ownership/latest.json")
    json_path.parent.mkdir(parents=True, exist_ok=True)
    json_path.write_text(
        json.dumps(
            {
                "generated_at": subprocess.run(
                    ["git", "show", "-s", "--format=%cI", "HEAD"],
                    check=False,
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                ).stdout.strip(),
                "areas": records,
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    print(f"Wrote {docs_path}")
    print(f"Wrote {json_path}")


if __name__ == "__main__":
    main()
