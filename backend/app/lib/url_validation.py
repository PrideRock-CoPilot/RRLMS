# Breadcrumbs: backend > app > lib > url validation
# Purpose: Provide the url validation shared module used across the application.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from typing import Any
from urllib.parse import urlparse
import re

from fastapi import HTTPException


_HTTP_SCHEMES = {"http", "https"}
_SAFE_RASTER_DATA_PREFIXES = (
    "data:image/png;base64,",
    "data:image/jpeg;base64,",
    "data:image/jpg;base64,",
    "data:image/gif;base64,",
    "data:image/webp;base64,",
)
_PLACEHOLDER_PATTERN = re.compile(r"\{\{[A-Z0-9_]+\}\}")


def validate_artifact_url(value: str | None) -> str:
    return _validate_http_url(value, detail="Artifact URLs must use http or https")


def validate_storage_link_url(value: str | None) -> str:
    return _validate_http_url(value, detail="Storage links must use http or https")


def validate_template_logo_url(value: str | None) -> str:
    normalized = _normalize_required_url(value, detail="Template logo URLs are required")
    if _is_safe_raster_data_uri(normalized):
        return normalized
    return _validate_http_url(
        normalized,
        detail="Template images must use http, https, or a safe raster data URI",
    )


def validate_template_button_url(value: str | None) -> str:
    normalized = _normalize_required_url(value, detail="Template button links are required")
    if _PLACEHOLDER_PATTERN.fullmatch(normalized):
        return normalized
    candidate = _replace_placeholders_with_safe_values(normalized)
    parsed = urlparse(candidate)
    if parsed.scheme.lower() not in _HTTP_SCHEMES:
        raise HTTPException(
            status_code=400,
            detail="Template button links must use http or https and may include {{TOKEN}} placeholders",
        )
    return normalized


def validate_email_template_payload(payload: dict[str, Any]) -> None:
    logo_url = payload.get("logoUrl") or payload.get("logo_url")
    if logo_url:
        validate_template_logo_url(str(logo_url))

    blocks = payload.get("blocks") or payload.get("blocks_json") or []
    if not isinstance(blocks, list):
        raise HTTPException(status_code=400, detail="Email template blocks must be a list")

    for block in blocks:
        if not isinstance(block, dict):
            continue
        block_type = str(block.get("type") or "").strip().lower()
        styles = block.get("styles") if isinstance(block.get("styles"), dict) else {}
        image_url = str(styles.get("imageUrl") or styles.get("image_url") or "").strip()
        button_link = str(styles.get("buttonLink") or styles.get("button_link") or "").strip()
        if block_type == "image" and image_url:
            validate_template_logo_url(image_url)
        if block_type == "button" and button_link:
            validate_template_button_url(button_link)


def _validate_http_url(value: str | None, *, detail: str) -> str:
    normalized = _normalize_required_url(value, detail=detail)
    parsed = urlparse(normalized)
    if parsed.scheme.lower() not in _HTTP_SCHEMES:
        raise HTTPException(status_code=400, detail=detail)
    if not parsed.netloc:
        raise HTTPException(status_code=400, detail=detail)
    return normalized


def _normalize_required_url(value: str | None, *, detail: str) -> str:
    normalized = str(value or "").strip()
    if not normalized:
        raise HTTPException(status_code=400, detail=detail)
    lowered = normalized.lower()
    if lowered.startswith(("javascript:", "file:", "vbscript:")):
        raise HTTPException(status_code=400, detail=detail)
    return normalized


def _replace_placeholders_with_safe_values(value: str) -> str:
    sanitized = _PLACEHOLDER_PATTERN.sub("placeholder", value)
    if "{" in sanitized or "}" in sanitized:
        raise HTTPException(
            status_code=400,
            detail="Template button links contain invalid placeholder syntax",
        )
    return sanitized


def _is_safe_raster_data_uri(value: str) -> bool:
    lowered = value.lower()
    return any(lowered.startswith(prefix) for prefix in _SAFE_RASTER_DATA_PREFIXES)
