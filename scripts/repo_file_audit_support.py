# Breadcrumbs: scripts > repo file audit support
# Purpose: Provide shared file classification and code-line counting rules for the repo audit.
# Public contract: Exports tracked_paths, rule_for_path, count_code_lines, has_metadata_labels, and has_section_comment.

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import re
import subprocess

HEADER_LABELS = ("Breadcrumbs:", "Purpose:", "Public contract:")
TAG_ONLY_RE = re.compile(r"^</?[A-Za-z][^{};]*>?$")
PUNCT_ONLY_RE = re.compile(r"^[<>{}\[\]()/,.;:=+-]+$")


@dataclass(frozen=True)
class RuleProfile:
    kind: str
    limit: int | None
    require_metadata: bool
    require_sections: bool
    exempt_reason: str | None = None


# Section: path classification

def tracked_paths(repo_root: Path) -> list[Path]:
    result = subprocess.run(
        ["git", "ls-files"],
        cwd=repo_root,
        capture_output=True,
        check=True,
        text=True,
    )
    return [
        repo_root / line
        for line in result.stdout.splitlines()
        if line.strip() and (repo_root / line).exists()
    ]


def rule_for_path(path: Path) -> RuleProfile:
    rel = path.as_posix()
    suffix = path.suffix.lower()
    if rel.startswith("FIGMA/"):
        return RuleProfile("exempt", None, False, False, "Archive content")
    if rel.startswith((".github/agents/", ".github/PULL_REQUEST_TEMPLATE/")):
        return RuleProfile("exempt", None, False, False, "GitHub metadata")
    if rel.startswith("copilot-skill/"):
        return RuleProfile("exempt", None, False, False, "Skill assets")
    if path.name in {"package-lock.json", "bundle_config_schema.json"}:
        return RuleProfile("exempt", None, False, False, "Machine-managed artifact")
    if rel == "backend/app/sql/ddl/create_all_tables.sql":
        return RuleProfile("exempt", None, False, False, "Generated schema output")
    if rel.startswith((".databricks/", ".vscode/", "dist/", "node_modules/", "playwright-report/", "test-results/")):
        return RuleProfile("exempt", None, False, False, "Generated or local artifact")
    if suffix in {".json", ".yml", ".yaml", ".html", ".bat", ".svg"}:
        return RuleProfile("exempt", None, False, False, "Managed format")
    if suffix == ".md":
        return RuleProfile("doc", None, False, False)
    if rel.startswith(("backend/tests/", "testing/", "tests/")):
        return RuleProfile("test", 300, False, False)
    if rel.startswith("backend/app/ops/") and suffix == ".py":
        return RuleProfile("ops", 350, True, False)
    if rel.startswith("backend/app/services/dev_seed_") and suffix == ".py":
        return RuleProfile("seed-data", 1500, True, False)
    if rel.startswith("backend/app/sql/ddl/"):
        return RuleProfile("ddl", 200, True, True)
    if rel.startswith(("backend/app/sql/queries/", "backend/app/sql/report_queries/")):
        return RuleProfile("query", 80, True, False)
    if rel.startswith("src/app/features/help-guide/"):
        return RuleProfile("feature-content", 300, False, False)
    if rel.startswith("src/app/features/requests/"):
        return RuleProfile("feature-workspace", 800, False, False)
    if rel.startswith(("src/app/lib/",)):
        return RuleProfile("frontend-module", 200, False, False)
    if rel.startswith(("src/app/pages/", "backend/app/api/")) or rel.endswith(("routes.tsx", "router.py")):
        return RuleProfile("orchestrator", 250, True, True)
    if rel.startswith(("src/app/components/", "src/app/features/")) and suffix in {".ts", ".tsx", ".css"}:
        return RuleProfile("component", 300, True, True)
    if rel.startswith(("backend/app/services/", "backend/app/repositories/", "backend/app/sql/")) and suffix == ".py":
        return RuleProfile("service", 250, True, True)
    if rel.startswith(("scripts/",)):
        return RuleProfile("script", 300, False, False)
    if rel.startswith(("backend/app/lib/",)):
        return RuleProfile("module", 200, True, True)
    if suffix in {".ts", ".tsx", ".js", ".mjs", ".py", ".sql", ".css"}:
        return RuleProfile("module", 200, True, True)
    return RuleProfile("exempt", None, False, False, "Unhandled format")


# Section: content checks

def count_code_lines(path: Path, text: str) -> int:
    suffix = path.suffix.lower()
    count = 0
    in_block_comment = False
    in_python_docstring = False
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if suffix == ".py":
            if in_python_docstring:
                if '"""' in line or "'''" in line:
                    in_python_docstring = False
                continue
            if line.startswith("#"):
                continue
            if line.startswith(('"""', "'''")):
                if line.count('"""') < 2 and line.count("'''") < 2:
                    in_python_docstring = True
                continue
            count += 1
            continue
        if in_block_comment:
            if "*/" in line:
                in_block_comment = False
            continue
        if suffix == ".sql" and line.startswith("--"):
            continue
        if line.startswith("//"):
            continue
        if line.startswith("/*"):
            if "*/" not in line:
                in_block_comment = True
            continue
        if line.startswith("*"):
            continue
        if suffix in {".ts", ".tsx", ".js", ".mjs"}:
            if PUNCT_ONLY_RE.fullmatch(line):
                continue
            if suffix == ".tsx" and (line.startswith("</") or TAG_ONLY_RE.fullmatch(line)):
                continue
        count += 1
    return count


def has_metadata_labels(path: Path, text: str) -> tuple[bool, bool]:
    lines = text.splitlines()[:16]
    header_found = all(any(label in line for line in lines) for label in HEADER_LABELS[1:])
    breadcrumbs_found = any(HEADER_LABELS[0] in line for line in lines)
    return header_found, breadcrumbs_found


def has_section_comment(path: Path, text: str) -> bool:
    suffix = path.suffix.lower()
    if suffix == ".md":
        return True
    comment_prefixes = {
        ".py": "#",
        ".sql": "--",
        ".ts": "//",
        ".tsx": "//",
        ".js": "//",
        ".mjs": "//",
        ".css": "/*",
    }
    prefix = comment_prefixes.get(suffix)
    if prefix is None:
        return True
    return any(
        "Section:" in line and line.strip().startswith(prefix[0])
        for line in text.splitlines()[4:]
    )
