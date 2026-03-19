from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, Request

from ..config import Settings
from ..domain.constants import (
    APPROVAL_PENDING,
    ROLE_ADMIN,
    ROLE_ANALYST,
    ROLE_MANAGER,
    ROLE_PRIORITY,
    ROLE_REQUESTER,
)
from ..lib.auth import (
    AUTH_MODE_ANONYMOUS,
    AUTH_MODE_APP,
    ActorContext,
    RoleAssignment,
    RoleScope,
    extract_request_identity,
    parse_role_scopes_json,
    row_to_role_assignment,
    row_to_role_scope,
)
from ..lib.identity_directory import IdentityDirectory
from ..repositories.rrlms_repository import RrlmsRepository


class AuthorizationService:
    def __init__(self, repository: RrlmsRepository, settings: Settings, identity_directory: IdentityDirectory):
        self.repository = repository
        self.settings = settings
        self.identity_directory = identity_directory

    def resolve_actor(self, request: Request) -> ActorContext:
        identity = extract_request_identity(request, self.settings)
        directory_user = None
        directory_groups: tuple[str, ...] = ()
        role_assignments: list[RoleAssignment] = []
        scopes: list[RoleScope] = []

        if identity.auth_mode != AUTH_MODE_ANONYMOUS:
            directory_user = self.identity_directory.get_user_by_email(
                identity.actor_email,
                fallback_name=identity.actor_name,
            )
            directory_groups = directory_user.groups if directory_user else ()
            principal_candidates = set(identity.principal_candidates)
            principal_candidates.update(
                group.strip().lower() for group in directory_groups if group.strip()
            )

            role_assignments = self._matching_role_assignments(
                identity.actor_email,
                directory_groups,
            )
            scopes = self._matching_scopes(
                principal_candidates,
                identity.actor_email,
                identity.actor_name,
                identity.actor_id,
            )

        assignment_scopes = [
            RoleScope(
                principal=assignment.principal_identifier,
                role=assignment.role_name,
                lob="*",
                state="*",
                submission_state="*",
                source=f"assignment:{assignment.assignment_type.lower()}",
            )
            for assignment in role_assignments
        ]

        effective_scopes = assignment_scopes + scopes

        if effective_scopes:
            actor_role = max(
                effective_scopes,
                key=lambda scope: ROLE_PRIORITY.get(scope.role, 0),
            ).role
            role_scopes = tuple(effective_scopes)
            access_granted = True
        else:
            actor_role, role_scopes, access_granted = self._fallback_role(
                identity.auth_mode,
                identity.actor_email,
            )

        return ActorContext(
            actor_id=identity.actor_id,
            actor_name=directory_user.display_name if directory_user else identity.actor_name,
            actor_email=identity.actor_email,
            actor_role=actor_role,
            user_token=identity.user_token,
            auth_mode=identity.auth_mode,
            access_granted=access_granted,
            directory_groups=tuple(directory_groups),
            role_scopes=role_scopes,
        )

    def ensure_authenticated_user(self, actor: ActorContext) -> None:
        if actor.auth_mode == "user":
            return
        raise HTTPException(
            status_code=401,
            detail="Databricks login is required for this route",
        )

    def ensure_access_granted(self, actor: ActorContext) -> None:
        self.ensure_authenticated_user(actor)
        if actor.access_granted:
            return
        raise HTTPException(
            status_code=403,
            detail="RRLMS access has not been granted for this actor",
        )

    def ensure_minimum_role(
        self,
        actor: ActorContext,
        minimum_role: str,
        *,
        detail: str | None = None,
    ) -> None:
        self.ensure_access_granted(actor)
        if actor.has_role(minimum_role):
            return
        raise HTTPException(
            status_code=403,
            detail=detail or f"{self._role_label(minimum_role)} role is required for this action",
        )

    def ensure_admin(self, actor: ActorContext) -> None:
        self.ensure_minimum_role(
            actor,
            ROLE_ADMIN,
            detail="Admin role is required for this action",
        )

    def ensure_export_access(self, actor: ActorContext) -> None:
        self.ensure_minimum_role(
            actor,
            ROLE_MANAGER,
            detail="Analytics export access is not permitted for this actor",
        )

    def ensure_export_download_access(
        self,
        actor: ActorContext,
        export_job: dict[str, Any],
    ) -> None:
        self.ensure_access_granted(actor)
        if actor.has_role(ROLE_ADMIN):
            return

        owner_email = str(export_job.get("requested_by_actor_email") or "").strip().lower()
        if owner_email and actor.actor_email.strip().lower() == owner_email:
            return

        raise HTTPException(
            status_code=403,
            detail="Export download access is not permitted for this actor",
        )

    def ensure_submission_visible(
        self,
        actor: ActorContext,
        submission: dict[str, Any],
        *,
        approval_steps: list[dict[str, Any]] | None = None,
        minimum_role: str = ROLE_ANALYST,
    ) -> None:
        if self.can_access_submission(
            actor,
            submission,
            approval_steps=approval_steps,
            minimum_role=minimum_role,
        ):
            return
        raise HTTPException(
            status_code=403,
            detail="Submission access is not permitted for this actor",
        )

    def can_access_submission(
        self,
        actor: ActorContext,
        submission: dict[str, Any],
        *,
        approval_steps: list[dict[str, Any]] | None = None,
        minimum_role: str = ROLE_ANALYST,
    ) -> bool:
        if not actor.access_granted:
            return False
        if actor.has_role(ROLE_ADMIN):
            return True
        if actor.allows(
            lob=submission.get("lob"),
            state=submission.get("state"),
            submission_state=submission.get("workflow_state"),
            minimum_role=minimum_role,
        ):
            return True

        candidate_names = {
            str(submission.get("assigned_analyst") or "").strip().lower(),
            str(submission.get("current_owner_name") or "").strip().lower(),
        }
        candidate_names.discard("")
        actor_name = actor.actor_name.strip().lower()
        actor_email = actor.actor_email.strip().lower()
        if actor_name and actor_name in candidate_names:
            return True
        if actor_email and actor_email in candidate_names:
            return True

        pending_approvals = approval_steps or []
        for approval in pending_approvals:
            is_current = bool(approval.get("is_current_step"))
            is_pending = str(approval.get("status") or "") == APPROVAL_PENDING
            if not (is_current or is_pending):
                continue
            approver_candidates = {
                str(approval.get("approver_name") or "").strip().lower(),
                str(approval.get("approver_email") or "").strip().lower(),
            }
            approver_candidates.discard("")
            if actor_name and actor_name in approver_candidates:
                return True
            if actor_email and actor_email in approver_candidates:
                return True
        return False

    def ensure_submission_approval_access(
        self,
        actor: ActorContext,
        submission: dict[str, Any],
        approval: dict[str, Any],
    ) -> None:
        if self.can_access_submission_approval(actor, submission, approval):
            return
        raise HTTPException(status_code=403, detail="Approval access is not permitted for this actor")

    def can_access_submission_approval(
        self,
        actor: ActorContext,
        submission: dict[str, Any],
        approval: dict[str, Any],
    ) -> bool:
        if not actor.access_granted:
            return False
        if actor.has_role(ROLE_ADMIN):
            return True

        approver_candidates = {
            approval.get("approver_name", "").strip().lower(),
            approval.get("approver_role", "").strip().upper(),
        }
        if actor.actor_name.strip().lower() in approver_candidates:
            return True
        if actor.actor_email.strip().lower() in approver_candidates:
            return True
        if actor.actor_role.strip().upper() in approver_candidates and actor.allows(
            lob=submission.get("lob"),
            state=submission.get("state"),
            submission_state=submission.get("workflow_state"),
            minimum_role=ROLE_MANAGER,
        ):
            return True
        return False

    def ensure_submission_action_access(
        self,
        actor: ActorContext,
        submission: dict[str, Any],
        *,
        minimum_role: str = ROLE_MANAGER,
    ) -> None:
        self.ensure_access_granted(actor)
        if actor.has_role(ROLE_ADMIN):
            return
        if actor.allows(
            lob=submission.get("lob"),
            state=submission.get("state"),
            submission_state=submission.get("workflow_state"),
            minimum_role=minimum_role,
        ):
            return
        raise HTTPException(
            status_code=403,
            detail="Submission action is not permitted for this actor",
        )

    def _fallback_role(
        self,
        auth_mode: str,
        actor_email: str,
    ) -> tuple[str, tuple[RoleScope, ...], bool]:
        if auth_mode == AUTH_MODE_APP:
            role = self.settings.system_actor_role
            return (
                role,
                (
                    RoleScope(
                        principal=actor_email.lower(),
                        role=role,
                        lob="*",
                        state="*",
                        submission_state="*",
                        source="default-app",
                    ),
                ),
                True,
            )
        return ROLE_REQUESTER, tuple(), False

    def _matching_scopes(
        self,
        principal_candidates: set[str] | None,
        actor_email: str,
        actor_name: str,
        actor_id: str,
    ) -> list[RoleScope]:
        if principal_candidates is None:
            principal_candidates = {
                actor_email.strip().lower(),
                actor_id.strip().lower(),
                actor_name.strip().lower(),
                actor_name.replace(" ", ".").strip().lower(),
                actor_name.replace(" ", "_").strip().lower(),
            }
        return [
            scope
            for scope in self._all_role_scopes()
            if scope.matches_principal(principal_candidates)
        ]

    def _all_role_scopes(self) -> list[RoleScope]:
        env_scopes = parse_role_scopes_json(self.settings.role_scopes_json)
        db_scopes = [
            row_to_role_scope(row)
            for row in self.repository.list_role_scope_rows()
            if row.get("principal")
        ]
        return env_scopes + db_scopes

    def _matching_role_assignments(
        self,
        actor_email: str,
        directory_groups: tuple[str, ...],
    ) -> list[RoleAssignment]:
        now = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
        normalized_email = actor_email.strip().lower()
        normalized_groups = {group.strip().lower() for group in directory_groups if group.strip()}
        matches: list[RoleAssignment] = []
        for row in self.repository.list_role_assignment_rows():
            effective_from = str(row.get("effective_from") or "")
            effective_until = str(row.get("effective_until") or "")
            if effective_from and effective_from > now:
                continue
            if effective_until and effective_until < now:
                continue

            assignment = row_to_role_assignment(row)
            principal_identifier = assignment.principal_identifier.strip().lower()
            if assignment.assignment_type == "USER" and principal_identifier == normalized_email:
                matches.append(assignment)
            elif assignment.assignment_type == "GROUP" and principal_identifier in normalized_groups:
                matches.append(assignment)
        return matches

    @staticmethod
    def _role_label(role: str) -> str:
        return role.replace("_", " ").title()
