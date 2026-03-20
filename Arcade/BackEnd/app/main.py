# Breadcrumbs: Arcade > BackEnd > app > main
# Purpose: Serve the standalone Arcade backend application and keep optional service seams explicit.
# Public contract: Exports the FastAPI application factory and module-level app instance.
from __future__ import annotations

from fastapi import FastAPI

from .models import ArcadeManifest, LeaderboardEntry
from .services.cabinet_manifest import build_arcade_manifest
from .services.leaderboards import build_deadline_dash_leaderboard


def create_application() -> FastAPI:
    fastapi_app = FastAPI(title="RRLMS Arcade Backend")

    @fastapi_app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "service": "rrlms-arcade-backend"}

    @fastapi_app.get("/api/manifest", response_model=ArcadeManifest)
    def manifest() -> ArcadeManifest:
        return build_arcade_manifest()

    @fastapi_app.get(
        "/api/leaderboards/deadline-dash",
        response_model=list[LeaderboardEntry],
    )
    def deadline_dash_leaderboard() -> list[LeaderboardEntry]:
        return build_deadline_dash_leaderboard()

    return fastapi_app


app = create_application()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("Arcade.BackEnd.app.main:app", host="127.0.0.1", port=8310, reload=False)