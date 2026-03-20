# Breadcrumbs: Arcade > BackEnd > app > models
# Purpose: Define the response models used by the standalone Arcade backend.
# Public contract: Exports Pydantic models returned by Arcade backend endpoints.
from __future__ import annotations

from pydantic import BaseModel


class CabinetRecord(BaseModel):
    id: str
    title: str
    status: str
    genre: str
    path: str
    description: str


class ArcadeManifest(BaseModel):
    workspace: str
    version: str
    cabinets: list[CabinetRecord]


class LeaderboardEntry(BaseModel):
    rank: int
    callsign: str
    score: int