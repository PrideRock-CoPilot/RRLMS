# Breadcrumbs: backend > app > services > runtime readiness service
# Purpose: Validate database availability and schema readiness without mutating runtime state at startup.
# Public contract: Exports RuntimeReadinessService and RuntimeReadinessSnapshot for startup checks and API health responses.
from __future__ import annotations

from dataclasses import dataclass
import logging
from typing import Any

from ..config import Settings
from ..repositories.base_runtime import utc_now_iso
from ..repositories.rrlms_repository import RrlmsRepository
from ..sql import table_names as tables


LOGGER = logging.getLogger(__name__)


@dataclass(frozen=True)
class RuntimeReadinessSnapshot:
    ready: bool
    status: str
    message: str
    checked_at: str
    data_backend: str
    catalog: str | None
    schema: str | None
    failure_code: str | None = None
    missing_tables: tuple[str, ...] = ()
    error_detail: str | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "ready": self.ready,
            "status": self.status,
            "message": self.message,
            "checked_at": self.checked_at,
            "data_backend": self.data_backend,
            "catalog": self.catalog,
            "schema": self.schema,
            "failure_code": self.failure_code,
            "missing_tables": list(self.missing_tables),
            "error_detail": self.error_detail,
        }


class RuntimeReadinessService:
    def __init__(self, repository: RrlmsRepository, settings: Settings):
        self._repository = repository
        self._settings = settings
        self._snapshot: RuntimeReadinessSnapshot | None = None

    def current_snapshot(self) -> RuntimeReadinessSnapshot:
        if self._snapshot is None:
            return self.refresh()
        return self._snapshot

    def refresh(self) -> RuntimeReadinessSnapshot:
        checked_at = utc_now_iso()

        if self._settings.data_backend == "sqlite" and not self._settings.sqlite_path.exists():
            self._snapshot = RuntimeReadinessSnapshot(
                ready=False,
                status="error",
                message=(
                    "The local RRLMS database is not initialized yet. "
                    "Run the runtime bootstrap before using the app."
                ),
                checked_at=checked_at,
                data_backend=self._settings.data_backend,
                catalog=None,
                schema=None,
                failure_code="database_unavailable",
                error_detail=str(self._settings.sqlite_path),
            )
            return self._snapshot

        try:
            missing_tables = tuple(self._repository.list_missing_tables(tables.ALL_TABLES))
        except Exception as error:
            LOGGER.warning("RRLMS runtime readiness check failed.", exc_info=error)
            self._snapshot = RuntimeReadinessSnapshot(
                ready=False,
                status="error",
                message=(
                    "RRLMS could not reach the configured database during startup validation. "
                    "Verify the Databricks connection and warehouse access."
                ),
                checked_at=checked_at,
                data_backend=self._settings.data_backend,
                catalog=self._catalog_name(),
                schema=self._schema_name(),
                failure_code="database_unavailable",
                error_detail=str(error),
            )
            return self._snapshot

        if missing_tables:
            self._snapshot = RuntimeReadinessSnapshot(
                ready=False,
                status="error",
                message=(
                    "RRLMS database schema is incomplete. "
                    "Run the schema bootstrap before using the app."
                ),
                checked_at=checked_at,
                data_backend=self._settings.data_backend,
                catalog=self._catalog_name(),
                schema=self._schema_name(),
                failure_code="schema_incomplete",
                missing_tables=missing_tables,
            )
            return self._snapshot

        self._snapshot = RuntimeReadinessSnapshot(
            ready=True,
            status="ok",
            message="RRLMS runtime dependencies are available.",
            checked_at=checked_at,
            data_backend=self._settings.data_backend,
            catalog=self._catalog_name(),
            schema=self._schema_name(),
        )
        return self._snapshot

    def _catalog_name(self) -> str | None:
        if self._settings.data_backend != "databricks":
            return None
        return self._settings.databricks_catalog

    def _schema_name(self) -> str | None:
        if self._settings.data_backend != "databricks":
            return None
        return self._settings.databricks_schema


__all__ = ["RuntimeReadinessService", "RuntimeReadinessSnapshot"]
