# Breadcrumbs: backend > app > api > runtime routes
# Purpose: Register runtime health and startup-readiness endpoints without mixing them into feature-specific route modules.
# Public contract: Exports include_runtime_routes for `/api/health` and related runtime diagnostics surfaces.
from __future__ import annotations

from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from ..services.rrlms_service import RrlmsService


def include_runtime_routes(router: APIRouter, service: RrlmsService) -> None:
    @router.get("/health")
    def health(refresh: bool = Query(default=False)) -> JSONResponse:
        snapshot = service.refresh_runtime_readiness() if refresh else service.get_runtime_readiness()
        return JSONResponse(
            status_code=200 if snapshot.ready else 503,
            content=snapshot.to_dict(),
        )


__all__ = ["include_runtime_routes"]
