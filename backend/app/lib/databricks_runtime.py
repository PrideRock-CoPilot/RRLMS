"""
Breadcrumbs: backend > app > lib > databricks runtime
Purpose: Resolve Databricks app credentials into SDK-ready auth objects for backend integrations.
Public contract: Exports DatabricksAppCredentials and resolve_app_databricks_credentials for workspace and SQL access setup.
"""
from __future__ import annotations

from dataclasses import dataclass

from databricks.sdk import WorkspaceClient
from databricks.sdk.core import Config

from ..config import Settings


@dataclass(frozen=True)
class DatabricksAppCredentials:
    host: str
    token: str | None = None
    client_id: str | None = None
    client_secret: str | None = None

    # Section: Databricks SDK builders

    def build_workspace_client(self) -> WorkspaceClient:
        if self.token:
            return WorkspaceClient(host=self.host, token=self.token)
        return WorkspaceClient(
            host=self.host,
            client_id=self.client_id,
            client_secret=self.client_secret,
        )

    def build_sdk_config(self) -> Config:
        if self.token:
            return Config(host=self.host, token=self.token)
        return Config(
            host=self.host,
            client_id=self.client_id,
            client_secret=self.client_secret,
        )


# Section: app credential resolution

def resolve_app_databricks_credentials(settings: Settings) -> DatabricksAppCredentials:
    if not settings.databricks_host:
        raise RuntimeError(
            "Databricks host must be configured through app.yaml via "
            "RRLMS_DATABRICKS_HOST_ENV or RRLMS_DATABRICKS_HOST."
        )

    if settings.databricks_token:
        return DatabricksAppCredentials(
            host=settings.databricks_host,
            token=settings.databricks_token,
        )

    if settings.databricks_client_id and settings.databricks_client_secret:
        return DatabricksAppCredentials(
            host=settings.databricks_host,
            client_id=settings.databricks_client_id,
            client_secret=settings.databricks_client_secret,
        )

    raise RuntimeError(
        "Databricks app authorization requires either a token or OAuth client credentials "
        "resolved through app.yaml. Configure RRLMS_DATABRICKS_TOKEN_ENV / "
        "RRLMS_DATABRICKS_TOKEN or RRLMS_DATABRICKS_CLIENT_ID_ENV / "
        "RRLMS_DATABRICKS_CLIENT_ID plus RRLMS_DATABRICKS_CLIENT_SECRET_ENV / "
        "RRLMS_DATABRICKS_CLIENT_SECRET."
    )
