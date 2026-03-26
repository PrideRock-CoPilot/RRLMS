# Breadcrumbs: scripts > run repo verification
# Purpose: Run the standard repo verification sequence with one command for local use and CI.
# Public contract: Runs build, file audit, Python compile checks, backend tests, and an optional routed Playwright smoke test.

from __future__ import annotations

from argparse import ArgumentParser
import os
from pathlib import Path
import socket
import subprocess
import sys


# Section: verification command helpers

def run_command(
    command: list[str],
    repo_root: Path,
    *,
    extra_env: dict[str, str] | None = None,
) -> None:
    env = os.environ.copy()
    if extra_env:
        env.update(extra_env)
    subprocess.run(
        command,
        cwd=repo_root,
        check=True,
        env=env,
    )


def npm_command() -> str:
    return "npm.cmd" if os.name == "nt" else "npm"


def npx_command() -> str:
    return "npx.cmd" if os.name == "nt" else "npx"


def playwright_command(repo_root: Path) -> str:
    candidates = [
        repo_root / "node_modules" / ".bin" / "playwright.cmd",
        repo_root / "node_modules" / ".bin" / "playwright",
    ]
    for candidate in candidates:
        if candidate.exists():
            return str(candidate)
    return npx_command()


def find_available_loopback_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
        probe.bind(("127.0.0.1", 0))
        return int(probe.getsockname()[1])


def e2e_smoke_command(repo_root: Path) -> list[str]:
    return [
        playwright_command(repo_root),
        "test",
        "tests/e2e/submission-workflow.spec.ts",
        "--project=chromium",
        "--reporter=line",
    ]


def build_commands(
    repo_root: Path,
    python_executable: str,
    audit_report: Path | None,
    *,
    include_e2e: bool,
) -> list[tuple[list[str], dict[str, str] | None]]:
    audit_command = [python_executable, "scripts/repo_file_audit.py"]
    if audit_report is not None:
        audit_command.extend(["--report", str(audit_report)])
    commands = [
        ([npm_command(), "run", "build"], None),
        (audit_command, None),
        ([
            python_executable,
            "-m",
            "compileall",
            "backend/app",
            "backend/tests",
            "scripts",
        ], None),
        ([
            python_executable,
            "-m",
            "unittest",
            "discover",
            "backend/tests",
            "-v",
        ], None),
    ]
    if include_e2e:
        commands.append(
            (
                e2e_smoke_command(repo_root),
                {
                    "RRLMS_E2E_BASE_URL": f"http://127.0.0.1:{find_available_loopback_port()}",
                },
            )
        )
    return commands


# Section: command-line entrypoint

def main() -> int:
    parser = ArgumentParser()
    parser.add_argument("--audit-report", type=Path, default=None)
    parser.add_argument("--include-e2e", action="store_true")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parents[1]
    python_executable = sys.executable
    audit_report = args.audit_report
    if audit_report is not None and not audit_report.is_absolute():
        audit_report = repo_root / audit_report

    for command, extra_env in build_commands(
        repo_root,
        python_executable,
        audit_report,
        include_e2e=args.include_e2e,
    ):
        run_command(command, repo_root, extra_env=extra_env)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
