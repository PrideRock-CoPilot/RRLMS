# Breadcrumbs: Arcade > BackEnd > app > services > leaderboards
# Purpose: Provide leaderboard data contracts for cabinet endpoints without tying gameplay to the backend.
# Public contract: Exports leaderboard builders used by the Arcade backend API layer.
from __future__ import annotations

from ..models import LeaderboardEntry


def build_deadline_dash_leaderboard() -> list[LeaderboardEntry]:
    return [
        LeaderboardEntry(rank=1, callsign="NIGHTSHIFT", score=412),
        LeaderboardEntry(rank=2, callsign="CUTOFF", score=365),
        LeaderboardEntry(rank=3, callsign="GREENBAR", score=318),
    ]