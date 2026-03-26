"""
Breadcrumbs: scripts > summarize slow logs
Purpose: Turn Databricks app slow-request and slow-sql logs into structured hotspot evidence.
Public contract: Reads a log file, writes summary.json and summary.md to the chosen output directory.
"""

from __future__ import annotations

from argparse import ArgumentParser
from collections import defaultdict
from pathlib import Path
import json
import re
import statistics


SLOW_REQUEST_RE = re.compile(
    r"slow_request route=(?P<route>.+?) status=(?P<status>\d+) latency_ms=(?P<latency>\d+) .*?threshold_ms=(?P<threshold>\d+)"
)
SLOW_SQL_RE = re.compile(
    r"slow_sql operation=(?P<operation>.+?) backend=.*? latency_ms=(?P<latency>\d+) rows=(?P<rows>\d+).*?threshold_ms=(?P<threshold>\d+)"
)


def summarize_numeric(values: list[int]) -> dict[str, float | int]:
    if not values:
        return {"count": 0, "avg_ms": 0, "p95_ms": 0, "max_ms": 0}
    ordered = sorted(values)
    p95_index = max(0, min(len(ordered) - 1, round(0.95 * (len(ordered) - 1))))
    return {
        "count": len(values),
        "avg_ms": round(statistics.mean(values), 1),
        "p95_ms": ordered[p95_index],
        "max_ms": max(values),
    }


def parse_log(log_text: str) -> dict[str, object]:
    request_latencies: dict[str, list[int]] = defaultdict(list)
    request_statuses: dict[str, set[int]] = defaultdict(set)
    sql_latencies: dict[str, list[int]] = defaultdict(list)
    sql_row_counts: dict[str, list[int]] = defaultdict(list)

    for line in log_text.splitlines():
        request_match = SLOW_REQUEST_RE.search(line)
        if request_match:
            route = request_match.group("route")
            request_latencies[route].append(int(request_match.group("latency")))
            request_statuses[route].add(int(request_match.group("status")))
            continue

        sql_match = SLOW_SQL_RE.search(line)
        if sql_match:
            operation = sql_match.group("operation")
            sql_latencies[operation].append(int(sql_match.group("latency")))
            sql_row_counts[operation].append(int(sql_match.group("rows")))

    request_summary = {
        route: {
            **summarize_numeric(latencies),
            "statuses": sorted(request_statuses[route]),
        }
        for route, latencies in sorted(
            request_latencies.items(),
            key=lambda item: max(item[1]),
            reverse=True,
        )
    }
    sql_summary = {
        operation: {
            **summarize_numeric(latencies),
            "max_rows": max(sql_row_counts[operation]) if sql_row_counts[operation] else 0,
        }
        for operation, latencies in sorted(
            sql_latencies.items(),
            key=lambda item: max(item[1]),
            reverse=True,
        )
    }

    return {
        "request_hotspots": request_summary,
        "sql_hotspots": sql_summary,
    }


def build_markdown(summary: dict[str, object], source_path: str) -> str:
    request_hotspots: dict[str, dict[str, object]] = summary["request_hotspots"]  # type: ignore[assignment]
    sql_hotspots: dict[str, dict[str, object]] = summary["sql_hotspots"]  # type: ignore[assignment]

    lines = [
        "# Databricks Slow-Log Summary",
        "",
        f"Source: `{source_path}`",
        "",
        "## Slow requests",
        "",
        "| Route | Count | Avg ms | P95 ms | Max ms | Statuses |",
        "|---|---:|---:|---:|---:|---|",
    ]
    for route, data in request_hotspots.items():
        lines.append(
            f"| {route} | {data['count']} | {data['avg_ms']} | {data['p95_ms']} | {data['max_ms']} | {', '.join(str(status) for status in data['statuses'])} |"
        )

    lines.extend(
        [
            "",
            "## Slow SQL",
            "",
            "| Operation | Count | Avg ms | P95 ms | Max ms | Max rows |",
            "|---|---:|---:|---:|---:|---:|",
        ]
    )
    for operation, data in sql_hotspots.items():
        lines.append(
            f"| {operation} | {data['count']} | {data['avg_ms']} | {data['p95_ms']} | {data['max_ms']} | {data['max_rows']} |"
        )

    return "\n".join(lines) + "\n"


def main() -> None:
    parser = ArgumentParser()
    parser.add_argument("--input", required=True, help="Path to the raw Databricks app log text file.")
    parser.add_argument(
        "--output-dir",
        required=True,
        help="Directory where summary.json and summary.md should be written.",
    )
    args = parser.parse_args()

    input_path = Path(args.input)
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    summary = parse_log(input_path.read_text(encoding="utf-8"))
    summary_path = output_dir / "summary.json"
    markdown_path = output_dir / "summary.md"

    summary_path.write_text(
        json.dumps(
            {
                "source": str(input_path),
                **summary,
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    markdown_path.write_text(
        build_markdown(summary, str(input_path)),
        encoding="utf-8",
    )

    print(f"Wrote {summary_path}")
    print(f"Wrote {markdown_path}")


if __name__ == "__main__":
    main()
