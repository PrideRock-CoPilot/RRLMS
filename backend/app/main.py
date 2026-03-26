# Breadcrumbs: backend > app > main
# Purpose: Implement the main module for this repository area.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from .api.router import create_api_router
from .config import Settings, get_settings
from .lib.databricks_sql_gateway import DatabricksSqlGatewaySaturationError
from .lib.runtime_metrics import RuntimeMetricsRegistry
from .repositories.rrlms_repository import RrlmsRepository
from .services.rrlms_service import RrlmsService


@asynccontextmanager
async def _application_lifespan(service: RrlmsService):
    service.refresh_runtime_readiness()
    try:
        yield
    finally:
        service.close()


def create_application(settings_override: Settings | None = None) -> FastAPI:
    resolved_settings = settings_override or get_settings()
    repository = RrlmsRepository(resolved_settings)
    runtime_metrics = RuntimeMetricsRegistry()
    service = RrlmsService(repository, resolved_settings, runtime_metrics=runtime_metrics)

    fastapi_app = FastAPI(
        title=resolved_settings.app_name,
        lifespan=lambda app: _application_lifespan(service),
    )
    fastapi_app.state.settings = resolved_settings
    fastapi_app.state.service = service
    fastapi_app.state.runtime_metrics = runtime_metrics

    fastapi_app.add_middleware(
        CORSMiddleware,
        allow_origins=[resolved_settings.cors_origin, "http://127.0.0.1:5173"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    fastapi_app.include_router(create_api_router(service))

    @fastapi_app.exception_handler(DatabricksSqlGatewaySaturationError)
    async def databricks_sql_gateway_saturation_handler(request, exc: DatabricksSqlGatewaySaturationError):
        return JSONResponse(
            status_code=503,
            headers={"Retry-After": "1"},
            content={
                "detail": "Databricks SQL capacity is temporarily saturated. Please retry shortly.",
            },
        )

    def _frontend_index() -> Path:
        return resolved_settings.frontend_dist_dir / "index.html"

    def _frontend_static_file(full_path: str) -> Path | None:
        if not full_path or full_path.endswith("/"):
            return None
        candidate = (resolved_settings.frontend_dist_dir / full_path).resolve()
        dist_root = resolved_settings.frontend_dist_dir.resolve()
        try:
            candidate.relative_to(dist_root)
        except ValueError:
            return None
        if candidate.is_file():
            return candidate
        return None

    if resolved_settings.serve_frontend and (resolved_settings.frontend_dist_dir / "assets").exists():
        fastapi_app.mount(
            "/assets",
            StaticFiles(directory=resolved_settings.frontend_dist_dir / "assets"),
            name="assets",
        )

    @fastapi_app.get("/")
    def root():
        index_file = _frontend_index()
        if index_file.exists():
            return FileResponse(index_file)
        return JSONResponse({"message": "RRLMS backend is running"})

    @fastapi_app.get("/{full_path:path}")
    def spa_fallback(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        static_file = _frontend_static_file(full_path)
        if static_file is not None:
            return FileResponse(static_file)
        index_file = _frontend_index()
        if index_file.exists():
            return FileResponse(index_file)
        raise HTTPException(status_code=404, detail="Frontend build not found")

    return fastapi_app


app = create_application()


if __name__ == "__main__":
    import uvicorn

    runtime_settings = get_settings()
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=runtime_settings.api_port, reload=False)
