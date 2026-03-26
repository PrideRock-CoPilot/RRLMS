# Breadcrumbs: backend > app > api > instrumented route
# Purpose: Wrap API route execution with request-scoped SQL leasing and runtime diagnostics collection.
# Public contract: Exports build_instrumented_api_route_class for use by the shared API router.
from __future__ import annotations

from time import monotonic

from fastapi import HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.routing import APIRoute

from ..lib.databricks_sql_gateway import DatabricksSqlGatewaySaturationError
from ..lib.performance_logging import log_slow_request
from ..repositories.base_records import get_audit_buffer
from ..services.rrlms_service import RrlmsService


# Section: route instrumentation

def build_instrumented_api_route_class(service: RrlmsService) -> type[APIRoute]:
    class InstrumentedApiRoute(APIRoute):
        def get_route_handler(self):
            original_handler = super().get_route_handler()
            route_key = self.path

            async def instrumented_handler(request: Request):
                metrics = service.runtime_metrics
                request_key = f"{request.method.upper()} {route_key}"
                started_at = monotonic()
                metrics.begin_request(request_key)
                scope_handle = None
                status_code = 500
                try:
                    readiness = service.get_runtime_readiness()
                    if route_key != "/api/health" and not readiness.ready:
                        status_code = 503
                        raise HTTPException(status_code=503, detail=readiness.message)

                    audit_buffer = get_audit_buffer()
                    audit_buffer.begin_request()
                    scope_handle = service.repository.db.start_request_scope()
                    response = await original_handler(request)
                    status_code = getattr(response, "status_code", 200)
                    return response
                except HTTPException as exc:
                    status_code = exc.status_code
                    raise
                except RequestValidationError:
                    status_code = 422
                    raise
                except DatabricksSqlGatewaySaturationError:
                    status_code = 503
                    raise
                finally:
                    # Flush buffered audit events before releasing the connection.
                    audit_buf = get_audit_buffer()
                    try:
                        if scope_handle is not None:
                            audit_buf.flush(service.repository)
                    except Exception:
                        audit_buf.discard()
                    scope_summary = {"db_borrows": 0}
                    if scope_handle is not None:
                        scope_summary = service.repository.db.finish_request_scope(scope_handle)
                    latency_ms = max(0, int(round((monotonic() - started_at) * 1000)))
                    log_slow_request(
                        route_key=request_key,
                        status_code=status_code,
                        latency_ms=latency_ms,
                        db_borrows=int(scope_summary.get("db_borrows", 0)),
                        threshold_ms=service.settings.slow_request_threshold_ms,
                    )
                    metrics.finish_request(
                        request_key,
                        status_code=status_code,
                        latency_ms=latency_ms,
                        db_borrows=int(scope_summary.get("db_borrows", 0)),
                    )

            return instrumented_handler

    return InstrumentedApiRoute


__all__ = ["build_instrumented_api_route_class"]
