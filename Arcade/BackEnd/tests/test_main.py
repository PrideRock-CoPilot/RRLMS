# Breadcrumbs: Arcade > BackEnd > tests > test main
# Purpose: Verify the standalone Arcade backend service contract stays stable as the workspace grows.
# Public contract: Defines backend tests for health, manifest, and leaderboard endpoints.
from __future__ import annotations

import unittest

from fastapi.testclient import TestClient

from Arcade.BackEnd.app.main import create_application


class ArcadeBackendTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(create_application())

    def test_health_endpoint_returns_service_status(self) -> None:
        response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"status": "ok", "service": "rrlms-arcade-backend"},
        )

    def test_manifest_endpoint_lists_cabinets(self) -> None:
        response = self.client.get("/api/manifest")
        payload = response.json()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(payload["workspace"], "RRLMS Arcade")
        self.assertTrue(any(cabinet["id"] == "deadline-dash" for cabinet in payload["cabinets"]))

    def test_deadline_dash_leaderboard_returns_ranked_rows(self) -> None:
        response = self.client.get("/api/leaderboards/deadline-dash")
        payload = response.json()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(payload[0]["rank"], 1)
        self.assertGreaterEqual(payload[0]["score"], payload[-1]["score"])


if __name__ == "__main__":
    unittest.main()