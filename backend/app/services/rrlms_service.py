# Breadcrumbs: backend > app > services > rrlms service
# Purpose: Coordinate the composed backend service graph and expose the stable RRLMS facade.
# Public contract: Exports RrlmsService as the root backend service entrypoint used by API routes and background operations.
from __future__ import annotations

from typing import Any

from fastapi import Request

from ..config import Settings
from ..lib.auth import ActorContext
from ..lib.identity_directory import IdentityDirectory
from ..lib.runtime_metrics import RuntimeMetricsRegistry
from ..repositories.rrlms_repository import RrlmsRepository
from .access_control_service import AccessControlService
from .admin_service import AdminService
from .approval_automation_service import ApprovalAutomationService
from .approval_runtime_service import ApprovalRuntimeService
from .analytics_service import AnalyticsService
from .authorization_service import AuthorizationService
from .catalog_service import CatalogService
from .genie_service import GenieService
from .notification_service import NotificationService
from .request_service import RequestService
from .review_link_service import ReviewLinkService
from .rrlms_service_admin import RrlmsServiceAdminMixin
from .rrlms_service_requests_reports import RrlmsServiceRequestsReportsMixin
from .rrlms_service_submissions import RrlmsServiceSubmissionsMixin
from .runtime_readiness_service import RuntimeReadinessService, RuntimeReadinessSnapshot
from .submission_service import SubmissionService
from .support import build_system_actor


# Section: service coordination

class RrlmsService(
    RrlmsServiceAdminMixin,
    RrlmsServiceRequestsReportsMixin,
    RrlmsServiceSubmissionsMixin,
):
    def __init__(
        self,
        repository: RrlmsRepository,
        settings: Settings,
        runtime_metrics: RuntimeMetricsRegistry | None = None,
    ):
        self.repository = repository
        self.settings = settings
        self.runtime_metrics = runtime_metrics or RuntimeMetricsRegistry()
        self.identity_directory = IdentityDirectory(settings)
        self.runtime_readiness = RuntimeReadinessService(repository, settings)
        self.authorization = AuthorizationService(repository, settings, self.identity_directory)
        self.review_links = ReviewLinkService(repository, settings)
        self.notifications = NotificationService(repository, settings, self.review_links)
        self.catalog = CatalogService(repository)
        self.genie = GenieService(settings)
        self.admin = AdminService(repository, self.authorization)
        self.access_control = AccessControlService(repository, self.identity_directory)
        self.requests = RequestService(repository, self.notifications)
        self.approval_runtime = ApprovalRuntimeService(repository, self.authorization, self.notifications, self.review_links)
        self.approval_automation = ApprovalAutomationService(repository, self.approval_runtime)
        self.submissions = SubmissionService(
            repository,
            self.authorization,
            self.notifications,
            self.approval_runtime,
            self.approval_automation,
        )
        self.analytics = AnalyticsService(repository, self.authorization, self.notifications)

    def close(self) -> None:
        self.repository.close()

    def refresh_runtime_readiness(self) -> RuntimeReadinessSnapshot:
        return self.runtime_readiness.refresh()

    def get_runtime_readiness(self) -> RuntimeReadinessSnapshot:
        return self.runtime_readiness.current_snapshot()

    def dispatch_pending_notifications(self) -> int:
        return self.notifications.dispatch_pending_events()

    def run_background_automation(self) -> dict[str, Any]:
        actor = build_system_actor(self.settings)
        return {
            "message": "Background automation completed successfully",
            "sla_scan": self.submissions.run_sla_scan(actor),
            "request_scan": self.requests.run_deadline_scan(actor),
            "governance_scan": self.submissions.run_governance_scan(actor),
            "approval_automation": self.approval_automation.run_once(actor),
            "delivered_events": self.notifications.dispatch_pending_events(),
        }

    def resolve_actor(self, request: Request) -> ActorContext:
        cached_actor = getattr(request.state, "rrlms_actor_context", None)
        if isinstance(cached_actor, ActorContext):
            return cached_actor
        actor = self.authorization.resolve_actor(request)
        request.state.rrlms_actor_context = actor
        return actor

    def require_authenticated_user(self, actor: ActorContext) -> None:
        self.authorization.ensure_authenticated_user(actor)

    def require_access_granted(self, actor: ActorContext) -> None:
        self.authorization.ensure_access_granted(actor)

    def require_minimum_role(self, actor: ActorContext, minimum_role: str) -> None:
        self.authorization.ensure_minimum_role(actor, minimum_role)

    def require_admin(self, actor: ActorContext) -> None:
        self.authorization.ensure_admin(actor)
