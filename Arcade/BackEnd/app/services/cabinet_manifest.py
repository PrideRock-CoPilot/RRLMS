# Breadcrumbs: Arcade > BackEnd > app > services > cabinet manifest
# Purpose: Centralize the Arcade backend cabinet manifest so service responses stay explicit and easy to extend.
# Public contract: Exports the manifest builder used by the Arcade backend API layer.
from __future__ import annotations

from ..models import ArcadeManifest, CabinetRecord


def build_arcade_manifest() -> ArcadeManifest:
    return ArcadeManifest(
        workspace="RRLMS Arcade",
        version="0.0.1",
        cabinets=[
            CabinetRecord(
                id="deadline-dash",
                title="Deadline Dash",
                status="playable",
                genre="Platform Runner",
                path="/cabinets/deadline-dash",
                description="Side-scrolling obstacle sprint through late-cycle chaos.",
            ),
            CabinetRecord(
                id="route-rush",
                title="Route Rush",
                status="coming-soon",
                genre="Delivery Dodger",
                path="/cabinets/route-rush",
                description="Courier-style delivery cabinet with traffic and timing pressure.",
            ),
            CabinetRecord(
                id="maze-watch",
                title="Maze Watch",
                status="coming-soon",
                genre="Maze Chase",
                path="/cabinets/maze-watch",
                description="Audit maze cabinet built for pursuit loops and route pressure.",
            ),
        ],
    )