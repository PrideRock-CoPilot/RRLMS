# Breadcrumbs: backend > app > api > response helpers
# Purpose: Centralize download responses shared by multiple API route modules.
# Public contract: Exports helpers that build attachment responses from export files and artifact payloads.

from __future__ import annotations

from fastapi import Response

from ..lib.tabular_exports import ExportFile


def export_file_response(export_file: ExportFile) -> Response:
    return Response(
        content=export_file.content,
        media_type=export_file.media_type,
        headers={"Content-Disposition": f'attachment; filename="{export_file.file_name}"'},
    )


def download_response(*, content: bytes, media_type: str, file_name: str) -> Response:
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{file_name}"'},
    )
