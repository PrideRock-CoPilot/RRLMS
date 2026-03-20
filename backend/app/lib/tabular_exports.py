# Breadcrumbs: backend > app > lib > tabular exports
# Purpose: Provide the shared tabular export entrypoint without keeping all format builders in one file.
# Public contract: Exports ExportFile and build_tabular_export for analytics and admin export flows.
from __future__ import annotations

from dataclasses import dataclass
from io import StringIO
import csv
from typing import Iterable

from .tabular_export_pdf import build_pdf_export
from .tabular_export_xlsx import build_xlsx_export


# Section: module implementation

@dataclass(frozen=True)
class ExportFile:
    file_name: str
    media_type: str
    content: bytes


def build_tabular_export(
    *,
    file_stem: str,
    title: str,
    headers: list[str],
    rows: Iterable[Iterable[object]],
    export_format: str,
) -> ExportFile:
    normalized_format = export_format.strip().lower()
    normalized_rows = [[_stringify_cell(value) for value in row] for row in rows]
    if normalized_format == "csv":
        return _build_csv_export(file_stem, headers, normalized_rows)
    if normalized_format == "xlsx":
        return _build_export_file(build_xlsx_export(file_stem, title, headers, normalized_rows))
    if normalized_format == "pdf":
        return _build_export_file(build_pdf_export(file_stem, title, headers, normalized_rows))
    raise ValueError(f"Unsupported export format: {export_format}")


def _build_csv_export(
    file_stem: str,
    headers: list[str],
    rows: list[list[str]],
) -> ExportFile:
    output = StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(headers)
    writer.writerows(rows)
    return ExportFile(
        file_name=f"{file_stem}.csv",
        media_type="text/csv;charset=utf-8",
        content=output.getvalue().encode("utf-8"),
    )


def _build_export_file(payload: tuple[str, str, bytes]) -> ExportFile:
    file_name, media_type, content = payload
    return ExportFile(file_name=file_name, media_type=media_type, content=content)


def _stringify_cell(value: object) -> str:
    if value is None:
        return ""
    text = str(value)
    stripped = text.lstrip()
    if stripped[:1] in {"=", "+", "-", "@"}:
        return f"'{text}"
    return text
