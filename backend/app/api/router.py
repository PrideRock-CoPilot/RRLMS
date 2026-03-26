# Breadcrumbs: backend > app > api > router
# Purpose: Compose the feature route modules into the single `/api` router exposed by the backend application.
# Public contract: Exports create_api_router as the stable backend API router entrypoint.

from __future__ import annotations

from fastapi import APIRouter

from ..services.rrlms_service import RrlmsService
from .access_routes import include_access_routes
from .analytics_routes import include_analytics_routes
from .catalog_routes import include_catalog_routes
from .config_routes import include_config_routes
from .email_routes import include_email_routes
from .genie_routes import include_genie_routes
from .instrumented_route import build_instrumented_api_route_class
from .request_routes import include_request_routes
from .review_routes import include_review_routes
from .route_context import RouteContext
from .runtime_routes import include_runtime_routes
from .submission_routes import include_submission_routes


def create_api_router(service: RrlmsService) -> APIRouter:
    router = APIRouter(
        prefix="/api",
        route_class=build_instrumented_api_route_class(service),
    )
    context = RouteContext(service)
    include_runtime_routes(router, service)
    include_access_routes(router, service, context)
    include_analytics_routes(router, service, context)
    include_catalog_routes(router, service, context)
    include_config_routes(router, service, context)
    include_email_routes(router, service, context)
    include_genie_routes(router, service, context)
    include_request_routes(router, service, context)
    include_review_routes(router, service, context)
    include_submission_routes(router, service, context)
    return router
