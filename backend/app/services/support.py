# Breadcrumbs: backend > app > services > support
# Purpose: Implement the support service behavior for the backend domain layer.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from ..config import Settings
from ..lib.auth import ActorContext, RoleScope
from ..repositories.base import utc_now_iso


def build_system_actor(settings: Settings) -> ActorContext:
    return ActorContext(
        actor_id=settings.system_actor_email.lower(),
        actor_name=settings.system_actor_name,
        actor_email=settings.system_actor_email,
        actor_role=settings.system_actor_role,
        user_token=None,
        auth_mode="app",
        access_granted=True,
        role_scopes=(
            RoleScope(
                principal=settings.system_actor_email.lower(),
                role=settings.system_actor_role,
                lob="*",
                state="*",
                submission_state="*",
                source="system",
            ),
        ),
    )
