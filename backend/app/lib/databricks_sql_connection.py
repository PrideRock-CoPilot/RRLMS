"""
Breadcrumbs: backend > app > lib > databricks sql connection
Purpose: Define reusable Databricks SQL connection specs and connection factory helpers.
Public contract: Exports DatabricksSqlConnectionSpec, DatabricksSqlGatewaySaturationError, and create_databricks_sql_connection for gateway-level SQL access.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from databricks.sdk.core import Config


# Section: Databricks SQL connection support

def _strip_protocol(value: str | None) -> str | None:
    return None if value is None else value.replace("https://", "").replace("http://", "").rstrip("/")


@dataclass(frozen=True)
class DatabricksSqlConnectionSpec:
    host: str
    http_path: str
    access_token: str | None = None
    client_id: str | None = None
    client_secret: str | None = None

    @property
    def server_hostname(self) -> str:
        hostname = _strip_protocol(self.host)
        if not hostname:
            raise RuntimeError("Databricks host is required for SQL connections.")
        return hostname

    @property
    def cache_key(self) -> tuple[str, ...]:
        if self.access_token:
            return ("token", self.server_hostname, self.http_path, self.access_token)
        return ("oauth", self.server_hostname, self.http_path, self.client_id or "", self.client_secret or "")


class DatabricksSqlGatewaySaturationError(RuntimeError):
    """Raised when the SQL gateway cannot lease another active connection before timeout."""


def create_databricks_sql_connection(spec: DatabricksSqlConnectionSpec) -> Any:
    from databricks import sql as databricks_sql

    connect_kwargs: dict[str, Any] = {
        "server_hostname": spec.server_hostname,
        "http_path": spec.http_path,
    }
    if spec.access_token:
        connect_kwargs["access_token"] = spec.access_token
    else:
        cfg = Config(host=spec.host, client_id=spec.client_id, client_secret=spec.client_secret)
        connect_kwargs["credentials_provider"] = lambda: cfg.authenticate
    return databricks_sql.connect(**connect_kwargs)
