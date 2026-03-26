# Breadcrumbs: scripts > repo file audit
# Purpose: Audit tracked repo files against the file governance standard and emit a review report.
# Public contract: Runs `python scripts/repo_file_audit.py --report <path>` and exits non-zero on non-exempt failures.

from __future__ import annotations

from argparse import ArgumentParser
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path
import subprocess
import sys

from repo_file_audit_architecture import architecture_failures
from repo_file_audit_support import (
    count_code_lines,
    has_metadata_labels,
    has_section_comment,
    rule_for_path,
    tracked_paths,
)


@dataclass(frozen=True)
class AuditRow:
    path: str
    status: str
    code_lines: int
    limit: int | None
    issues: tuple[str, ...]
    note: str = ""


# Section: rule evaluation

def markdown_failures(path: Path, text: str) -> list[str]:
    return [] if any(line.strip() for line in text.splitlines()) else ["MISSING_HEADER"]


def audit_file(path: Path, repo_root: Path) -> AuditRow:
    profile = rule_for_path(path.relative_to(repo_root))
    rel_path = path.relative_to(repo_root).as_posix()
    if rel_path.startswith("src/imports/pasted_text/"):
        return AuditRow(rel_path, "FAIL", 0, profile.limit, ("REDUNDANT_FILE",))
    if profile.kind == "exempt":
        return AuditRow(rel_path, "EXEMPT", 0, None, (), profile.exempt_reason or "")
    text = path.read_text(encoding="utf-8", errors="ignore")
    code_lines = count_code_lines(path, text)
    failures: list[str] = []
    if path.suffix.lower() == ".md":
        failures.extend(markdown_failures(path, text))
    else:
        if profile.require_metadata and code_lines > 5:
            header_found, breadcrumbs_found = has_metadata_labels(path, text)
            if not header_found:
                failures.append("MISSING_HEADER")
            if not breadcrumbs_found:
                failures.append("MISSING_BREADCRUMBS")
        if profile.require_sections and code_lines > 250 and not has_section_comment(path, text):
            failures.append("MISSING_SECTION_COMMENTS")
    failures.extend(architecture_failures(path.relative_to(repo_root), text))
    if profile.limit is not None and code_lines > profile.limit:
        failures.append("LOC_LIMIT")
    status = "FAIL" if failures else "PASS"
    return AuditRow(rel_path, status, code_lines, profile.limit, tuple(sorted(set(failures))))


# Section: report rendering

def render_report(rows: list[AuditRow]) -> str:
    generated_at = datetime.now(UTC).strftime("%Y-%m-%d %H:%M:%SZ")
    passed = sum(row.status == "PASS" for row in rows)
    failed = [row for row in rows if row.status == "FAIL"]
    exempt = sum(row.status == "EXEMPT" for row in rows)
    lines = [
        "# Repository File Audit",
        "",
        "Breadcrumbs: docs > reviews > repository file audit",
        "",
        "## Purpose",
        "",
        "Record the current repo-wide file hygiene status against the enforced governance rules.",
        "",
        f"Generated at: `{generated_at}`",
        "",
        "## Summary",
        "",
        f"- Total tracked files reviewed: `{len(rows)}`",
        f"- Passed: `{passed}`",
        f"- Failed: `{len(failed)}`",
        f"- Exempt: `{exempt}`",
        "",
    ]
    if failed:
        lines.extend(["## Failed Files", "", "| Path | Code LOC | Limit | Issues |", "|------|----------|-------|--------|"])
        for row in failed:
            limit = str(row.limit) if row.limit is not None else "-"
            lines.append(f"| `{row.path}` | {row.code_lines} | {limit} | {', '.join(row.issues)} |")
        lines.append("")
    lines.extend(["## Full Inventory", "", "| Path | Status | Code LOC | Limit | Issues | Notes |", "|------|--------|----------|-------|--------|-------|"])
    for row in rows:
        limit = str(row.limit) if row.limit is not None else "-"
        issue_text = ", ".join(row.issues) if row.issues else "-"
        note_text = row.note or "-"
        lines.append(f"| `{row.path}` | {row.status} | {row.code_lines} | {limit} | {issue_text} | {note_text} |")
    lines.append("")
    return "\n".join(lines)


def default_report_path(repo_root: Path) -> Path:
    today = datetime.now(UTC).date().isoformat()
    return repo_root / "docs" / "reviews" / f"repo-file-audit-{today}.md"


def safe_directory_command(repo_root: Path) -> str:
    safe_path = repo_root.resolve().as_posix()
    if len(safe_path) > 1 and safe_path[1] == ":":
        safe_path = safe_path[0].upper() + safe_path[1:]
    return f"git config --global --add safe.directory {safe_path}"


def tracked_paths_or_exit(repo_root: Path) -> list[Path]:
    try:
        return tracked_paths(repo_root)
    except subprocess.CalledProcessError as error:
        stderr = (error.stderr or "").strip()
        if "safe.directory" in stderr:
            print("Git refused to enumerate tracked files because this checkout is not marked as a safe directory.", file=sys.stderr)
            print(f"Run `{safe_directory_command(repo_root)}` and rerun the audit.", file=sys.stderr)
            raise SystemExit(2) from error
        raise


def main() -> int:
    parser = ArgumentParser()
    parser.add_argument("--report", type=Path, default=None)
    args = parser.parse_args()
    repo_root = Path(__file__).resolve().parents[1]
    report_path = args.report or default_report_path(repo_root)
    rows = sorted(
        (audit_file(path, repo_root) for path in tracked_paths_or_exit(repo_root)),
        key=lambda row: (row.status != "FAIL", row.path),
    )
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(render_report(rows), encoding="utf-8")
    return 1 if any(row.status == "FAIL" for row in rows) else 0


if __name__ == "__main__":
    raise SystemExit(main())
