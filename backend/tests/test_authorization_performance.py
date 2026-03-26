"""
Breadcrumbs: backend > tests > authorization performance
Purpose: Verify request actor caching and authorization cache invalidation behavior without depending on startup mutation.
Public contract: Covers authorization cache reuse and request-state actor caching for the backend service layer.
"""
from __future__ import annotations

from pathlib import Path
from unittest import TestCase
from unittest.mock import Mock

from starlette.requests import Request

from backend.app.config import Settings
from backend.app.lib.auth import ActorContext
from backend.app.lib.identity_directory import DirectoryUser
from backend.app.services.authorization_service import AuthorizationService
from backend.app.services.rrlms_service import RrlmsService


# Section: test support

def _build_settings() -> Settings:
    return Settings(
        app_name="RRLMS API",
        api_port=3001,
        data_backend="sqlite",
        sqlite_path=Path("backend/data/test.db"),
        databricks_use_resource_bindings=False,
        databricks_host=None,
        databricks_client_id=None,
        databricks_client_secret=None,
        databricks_token=None,
        databricks_http_path=None,
        databricks_sql_warehouse_id=None,
        databricks_sql_gateway_idle_ttl_seconds=300,
        databricks_sql_gateway_max_idle_per_key=1,
        authorization_cache_ttl_seconds=60,
        identity_cache_ttl_seconds=300,
        genie_space_id=None,
        databricks_catalog="main",
        databricks_schema="rrlms",
        table_prefix="RRLMS_",
        table_format="delta",
        enable_lakebase=False,
        cors_origin="http://localhost:5173",
        enable_dev_seed=False,
        frontend_dist_dir=Path("dist"),
        serve_frontend=False,
        use_databricks_user_auth=True,
        local_dev_auth_mode="disabled",
        local_dev_user_name="Local User",
        local_dev_user_email="local@rrlms.local",
        local_dev_user_token="local-token",
        role_scopes_json=None,
        system_actor_name="System",
        system_actor_email="system@rrlms.local",
        system_actor_role="ADMIN",
        default_user_role="REQUESTER",
        app_base_url="http://localhost:3001",
        notification_sink="disabled",
        notification_smtp_host=None,
        notification_smtp_port=25,
        notification_smtp_username=None,
        notification_smtp_password=None,
        notification_sender_email=None,
        notification_sender_name="RRLMS",
        notification_smtp_use_tls=True,
    )


def _request(email: str = "analyst@example.com", name: str = "Analyst User") -> Request:
    headers = [
        (b"x-forwarded-access-token", b"token-123"),
        (b"x-forwarded-email", email.encode("utf-8")),
        (b"x-forwarded-preferred-username", name.encode("utf-8")),
    ]
    scope = {
        "type": "http",
        "method": "GET",
        "path": "/api/dashboard",
        "headers": headers,
    }
    return Request(scope)


class _FakeRepository:
    def __init__(self) -> None:
        self.role_scope_calls = 0
        self.role_assignment_calls = 0
        self.config_value_calls = 0

    def list_role_scope_rows(self) -> list[dict[str, str]]:
        self.role_scope_calls += 1
        return [
            {
                "id": "scope-1",
                "principal": "analyst@example.com",
                "role": "ANALYST",
                "lob": "*",
                "state": "*",
                "submission_state": "*",
            }
        ]

    def list_role_assignment_rows(self) -> list[dict[str, str]]:
        self.role_assignment_calls += 1
        return []

    def list_config_value_rows(
        self,
        config_type: str | None = None,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, str]]:
        self.config_value_calls += 1
        return [{"display_value": "ADMIN"}]


class _FakeIdentityDirectory:
    def __init__(self) -> None:
        self.lookup_calls = 0
        self.invalidate_calls = 0

    def get_user_by_email(
        self,
        email: str,
        *,
        fallback_name: str | None = None,
    ) -> DirectoryUser:
        self.lookup_calls += 1
        return DirectoryUser(
            id=email,
            display_name=fallback_name or email,
            email=email,
            user_name=email,
            active=True,
            groups=(),
        )

    def invalidate_cache(self) -> None:
        self.invalidate_calls += 1


# Section: performance-oriented cache tests

class AuthorizationPerformanceTests(TestCase):
    def test_resolve_actor_reuses_cached_role_data_across_requests(self) -> None:
        repository = _FakeRepository()
        identity_directory = _FakeIdentityDirectory()
        service = AuthorizationService(repository, _build_settings(), identity_directory)

        first_actor = service.resolve_actor(_request())
        second_actor = service.resolve_actor(_request())

        self.assertEqual(first_actor.actor_role, "ANALYST")
        self.assertEqual(second_actor.actor_role, "ANALYST")
        self.assertEqual(repository.role_scope_calls, 1)
        self.assertEqual(repository.role_assignment_calls, 1)
        self.assertEqual(identity_directory.lookup_calls, 2)

    def test_invalidate_cache_forces_role_data_refresh(self) -> None:
        repository = _FakeRepository()
        identity_directory = _FakeIdentityDirectory()
        service = AuthorizationService(repository, _build_settings(), identity_directory)

        service.resolve_actor(_request())
        service.invalidate_cache()
        service.resolve_actor(_request())

        self.assertEqual(repository.role_scope_calls, 2)
        self.assertEqual(repository.role_assignment_calls, 2)
        self.assertEqual(identity_directory.invalidate_calls, 1)

    def test_approval_override_roles_uses_config_cache_until_invalidated(self) -> None:
        repository = _FakeRepository()
        identity_directory = _FakeIdentityDirectory()
        service = AuthorizationService(repository, _build_settings(), identity_directory)

        first_roles = service.approval_override_roles(user_token="token-123")
        second_roles = service.approval_override_roles(user_token="token-123")

        self.assertEqual(first_roles, ("ADMIN",))
        self.assertEqual(second_roles, ("ADMIN",))
        self.assertEqual(repository.config_value_calls, 1)

        service.invalidate_cache()
        service.approval_override_roles(user_token="token-123")

        self.assertEqual(repository.config_value_calls, 2)

    def test_rrlms_service_caches_actor_on_request_state(self) -> None:
        repository = Mock()
        service = RrlmsService(repository, _build_settings())
        actor = ActorContext(
            actor_id="analyst@example.com",
            actor_name="Analyst User",
            actor_email="analyst@example.com",
            actor_role="ANALYST",
            user_token="token-123",
            auth_mode="user",
            access_granted=True,
        )
        service.authorization.resolve_actor = Mock(return_value=actor)

        request = _request()
        first_actor = service.resolve_actor(request)
        second_actor = service.resolve_actor(request)

        self.assertIs(first_actor, second_actor)
        service.authorization.resolve_actor.assert_called_once()
