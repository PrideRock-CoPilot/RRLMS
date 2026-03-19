from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from .api.router import create_api_router
from .config import Settings, get_settings
from .repositories.rrlms_repository import RrlmsRepository
from .services.rrlms_service import RrlmsService


def create_application(settings_override: Settings | None = None) -> FastAPI:
    resolved_settings = settings_override or get_settings()
    repository = RrlmsRepository(resolved_settings)
    service = RrlmsService(repository, resolved_settings)

    fastapi_app = FastAPI(title=resolved_settings.app_name)
    fastapi_app.state.settings = resolved_settings
    fastapi_app.state.service = service

    fastapi_app.add_middleware(
        CORSMiddleware,
        allow_origins=[resolved_settings.cors_origin, "http://127.0.0.1:5173"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    fastapi_app.include_router(create_api_router(service))

    @fastapi_app.on_event("startup")
    def on_startup() -> None:
        if resolved_settings.bootstrap_schema_on_startup:
            service.bootstrap()

    def _frontend_index() -> Path:
        return resolved_settings.frontend_dist_dir / "index.html"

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
