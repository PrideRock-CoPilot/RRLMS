from __future__ import annotations

from typing import Any

from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, Request, Response

from ..domain.constants import ROLE_ADMIN, ROLE_ANALYST, ROLE_MANAGER
from ..schemas.requests import (
    ActivationPayload,
    AccessRequestCreatePayload,
    AccessRequestDecisionPayload,
    AnalyticsExportRequest,
    CatalogEntryPayload,
    ConfigDropdownCreatePayload,
    ConfigDropdownDeactivatePayload,
    EmailTemplatePayload,
    GenieMessageCreatePayload,
    HolidayCreatePayload,
    NotificationRuleCreatePayload,
    RoleAssignmentCreatePayload,
    RoleScopeCreatePayload,
    SlaProfileCreatePayload,
    SubmissionActionPayload,
    SubmissionApprovalPayload,
    SubmissionArtifactCreatePayload,
    SubmissionCommentCreatePayload,
    SubmissionCreatePayload,
    SubmissionTaskCreatePayload,
    SubmissionTaskUpdatePayload,
    UserAgreementCreatePayload,
)
from ..services.rrlms_service import RrlmsService


def create_api_router(service: RrlmsService) -> APIRouter:
    router = APIRouter(prefix="/api")

    def current_actor(request: Request):
        return service.resolve_actor(request)

    def authenticated_actor(request: Request):
        actor = current_actor(request)
        service.require_authenticated_user(actor)
        return actor

    def access_granted_actor(request: Request):
        actor = current_actor(request)
        service.require_access_granted(actor)
        return actor

    def actor_with_role(request: Request, minimum_role: str):
        actor = current_actor(request)
        service.require_minimum_role(actor, minimum_role)
        return actor

    @router.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "message": "RRLMS API is running"}

    @router.get("/dashboard")
    def dashboard(request: Request) -> dict[str, Any]:
        actor = access_granted_actor(request)
        return service.get_dashboard(actor)

    @router.get("/catalog")
    def list_catalog(request: Request) -> list[dict[str, Any]]:
        actor = actor_with_role(request, ROLE_ANALYST)
        return service.list_reports(actor)

    @router.get("/catalog/{report_id}")
    def get_catalog_item(report_id: str, request: Request) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ANALYST)
        report = service.get_report(report_id, actor)
        if not report:
            raise HTTPException(status_code=404, detail="Catalog entry not found")
        return report

    @router.get("/catalog/{report_id}/editor")
    def get_catalog_editor(report_id: str, request: Request) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        report = service.get_report_editor(report_id, actor)
        if not report:
            raise HTTPException(status_code=404, detail="Catalog entry not found")
        return report

    @router.post("/catalog")
    def create_catalog_item(
        payload: CatalogEntryPayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        report = service.save_report(payload.model_dump(exclude_none=True), actor)
        return {"id": report["id"], "message": "Catalog entry created successfully", "report": report}

    @router.put("/catalog/{report_id}")
    def update_catalog_item(
        report_id: str,
        payload: CatalogEntryPayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        report = service.save_report(
            payload.model_dump(exclude_none=True),
            actor,
            report_id=report_id,
        )
        return {"message": "Catalog entry updated successfully", "report": report}

    @router.put("/catalog/{report_id}/activation")
    def set_catalog_activation(
        report_id: str,
        payload: ActivationPayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        report = service.set_report_active(report_id, payload.active, actor)
        if not report:
            raise HTTPException(status_code=404, detail="Catalog entry not found")
        return {"message": "Catalog entry updated successfully", "report": report}

    @router.post("/catalog/{report_id}/submissions")
    def start_submission(
        report_id: str,
        payload: SubmissionCreatePayload,
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ANALYST)
        submission = service.start_submission(
            report_id,
            payload.model_dump(exclude_none=True),
            actor,
        )
        if not submission:
            raise HTTPException(status_code=404, detail="Catalog entry not found")
        background_tasks.add_task(service.dispatch_pending_notifications)
        return {
            "id": submission["submission"]["id"],
            "message": "Submission created successfully",
            "submission": submission,
        }

    @router.get("/submissions")
    def list_submissions(
        request: Request,
        payor: str | None = None,
        state: str | None = None,
        lob: str | None = None,
        status: str | None = None,
        regulatoryBody: str | None = None,
        workflowState: str | None = None,
        reportId: str | None = None,
    ) -> list[dict[str, Any]]:
        actor = actor_with_role(request, ROLE_ANALYST)
        return service.list_submissions(
            actor,
            {
                "payor": payor,
                "state": state,
                "lob": lob,
                "status": status,
                "regulatoryBody": regulatoryBody,
                "workflowState": workflowState,
                "reportId": reportId,
            }
        )

    @router.get("/submissions/{submission_id}")
    def get_submission_detail(submission_id: str, request: Request) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ANALYST)
        detail = service.get_submission_detail(submission_id, actor)
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.get("/approvals/pending")
    def list_pending_approvals(request: Request) -> list[dict[str, Any]]:
        actor = actor_with_role(request, ROLE_ANALYST)
        return service.list_pending_approvals(actor)

    @router.get("/me/access")
    def get_current_access(request: Request) -> dict[str, Any]:
        actor = service.resolve_actor(request)
        return service.get_current_access_snapshot(actor)

    @router.get("/me/agreements")
    def list_current_user_agreements(request: Request) -> list[dict[str, Any]]:
        actor = authenticated_actor(request)
        return service.list_current_user_agreements(actor)

    @router.get("/genie")
    def get_genie_shell_state(request: Request) -> dict[str, Any]:
        actor = access_granted_actor(request)
        return service.get_genie_shell_state(actor)

    @router.get("/genie/conversations")
    def list_genie_conversations(
        request: Request,
        page_size: int = Query(default=12, ge=1, le=50),
    ) -> dict[str, Any]:
        actor = access_granted_actor(request)
        return service.list_genie_conversations(actor, page_size=page_size)

    @router.get("/genie/conversations/{conversation_id}/messages")
    def list_genie_messages(conversation_id: str, request: Request) -> dict[str, Any]:
        actor = access_granted_actor(request)
        return service.list_genie_messages(actor, conversation_id)

    @router.post("/genie/conversations")
    def start_genie_conversation(
        payload: GenieMessageCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = access_granted_actor(request)
        return service.start_genie_conversation(actor, payload.content)

    @router.post("/genie/conversations/{conversation_id}/messages")
    def create_genie_message(
        conversation_id: str,
        payload: GenieMessageCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = access_granted_actor(request)
        return service.create_genie_message(actor, conversation_id, payload.content)

    @router.post("/access-requests")
    def submit_access_request(
        payload: AccessRequestCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = authenticated_actor(request)
        record = service.submit_access_request(payload.model_dump(exclude_none=True), actor)
        return {"message": "Access request submitted successfully", "record": record}

    @router.post("/me/agreements/{agreement_id}/accept")
    def accept_user_agreement(
        agreement_id: str,
        request: Request,
    ) -> dict[str, Any]:
        actor = authenticated_actor(request)
        record = service.accept_user_agreement(agreement_id, request, actor)
        if not record:
            raise HTTPException(status_code=404, detail="Agreement not found")
        return {"message": "Agreement accepted successfully", "record": record}

    @router.post("/submissions/{submission_id}/tasks")
    def add_submission_task(
        submission_id: str,
        payload: SubmissionTaskCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ANALYST)
        detail = service.add_submission_task(
            submission_id,
            payload.model_dump(exclude_none=True),
            actor,
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.put("/submissions/{submission_id}/tasks/{task_id}")
    def update_submission_task(
        submission_id: str,
        task_id: str,
        payload: SubmissionTaskUpdatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ANALYST)
        detail = service.update_submission_task(
            submission_id,
            task_id,
            payload.model_dump(exclude_none=True),
            actor,
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Task not found")
        return detail

    @router.post("/submissions/{submission_id}/artifacts")
    def add_submission_artifact(
        submission_id: str,
        payload: SubmissionArtifactCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ANALYST)
        detail = service.add_submission_artifact(
            submission_id,
            payload.model_dump(exclude_none=True),
            actor,
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.put("/submissions/{submission_id}/artifacts/{artifact_id}/archive")
    def archive_submission_artifact(
        submission_id: str,
        artifact_id: str,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ANALYST)
        detail = service.archive_submission_artifact(submission_id, artifact_id, actor)
        if not detail:
            raise HTTPException(status_code=404, detail="Artifact not found")
        return detail

    @router.post("/submissions/{submission_id}/comments")
    def add_submission_comment(
        submission_id: str,
        payload: SubmissionCommentCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ANALYST)
        detail = service.add_submission_comment(
            submission_id,
            payload.model_dump(exclude_none=True),
            actor,
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.post("/submissions/{submission_id}/approvals/{approval_id}")
    def apply_submission_approval(
        submission_id: str,
        approval_id: str,
        payload: SubmissionApprovalPayload,
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        actor = access_granted_actor(request)
        detail = service.apply_approval_action(
            submission_id,
            approval_id,
            payload.model_dump(exclude_none=True),
            actor,
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Approval step not found")
        background_tasks.add_task(service.dispatch_pending_notifications)
        return detail

    @router.post("/submissions/{submission_id}/actions")
    def apply_submission_action(
        submission_id: str,
        payload: SubmissionActionPayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_MANAGER)
        detail = service.apply_submission_action(
            submission_id,
            payload.model_dump(exclude_none=True),
            actor,
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.get("/config")
    def config(request: Request) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        return service.get_admin_config(actor)

    @router.post("/config/dropdowns")
    def create_dropdown_value(
        payload: ConfigDropdownCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.create_config_value(payload.model_dump(exclude_none=True), actor)
        return {"message": "Dropdown value created successfully", "record": record}

    @router.put("/config/dropdowns/{config_value_id}/deactivate")
    def deactivate_dropdown_value(
        config_value_id: str,
        payload: ConfigDropdownDeactivatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.end_config_value(config_value_id, payload.model_dump(exclude_none=True), actor)
        if not record:
            raise HTTPException(status_code=404, detail="Dropdown value not found")
        return {"message": "Dropdown value deactivated successfully", "record": record}

    @router.post("/config/holidays")
    def create_holiday(
        payload: HolidayCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.create_holiday(payload.model_dump(exclude_none=True), actor)
        return {"message": "Holiday created successfully", "record": record}

    @router.post("/config/role-scopes")
    def create_role_scope(
        payload: RoleScopeCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.create_role_scope(payload.model_dump(exclude_none=True), actor)
        return {"message": "Role scope created successfully", "record": record}

    @router.post("/config/role-assignments")
    def create_role_assignment(
        payload: RoleAssignmentCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.create_role_assignment(payload.model_dump(exclude_none=True), actor)
        return {"message": "Role assignment created successfully", "record": record}

    @router.put("/config/role-assignments/{assignment_id}/deactivate")
    def deactivate_role_assignment(
        assignment_id: str,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.deactivate_role_assignment(assignment_id, actor)
        if not record:
            raise HTTPException(status_code=404, detail="Role assignment not found")
        return {"message": "Role assignment deactivated successfully", "record": record}

    @router.post("/config/access-requests/{request_id}/review")
    def review_access_request(
        request_id: str,
        payload: AccessRequestDecisionPayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.review_access_request(request_id, payload.model_dump(exclude_none=True), actor)
        if not record:
            raise HTTPException(status_code=404, detail="Access request not found")
        return {"message": "Access request reviewed successfully", "record": record}

    @router.post("/config/user-agreements")
    def create_user_agreement(
        payload: UserAgreementCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.create_user_agreement(payload.model_dump(exclude_none=True), actor)
        return {"message": "User agreement created successfully", "record": record}

    @router.post("/config/notification-rules")
    def create_notification_rule(
        payload: NotificationRuleCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.create_notification_rule(payload.model_dump(exclude_none=True), actor)
        return {"message": "Notification rule created successfully", "record": record}

    @router.post("/config/sla-profiles")
    def create_sla_profile(
        payload: SlaProfileCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.create_sla_profile(payload.model_dump(exclude_none=True), actor)
        return {"message": "SLA profile created successfully", "record": record}

    @router.put("/config/export-jobs/{export_job_id}/archive")
    def archive_export_job(
        export_job_id: str,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        record = service.archive_export_job(export_job_id, actor)
        if not record:
            raise HTTPException(status_code=404, detail="Export job not found")
        return {"message": "Export job archived successfully", "record": record}

    @router.get("/audit")
    def audit(
        request: Request,
        entity_type: str | None = None,
        actor_id: str | None = None,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        return service.get_audit_log(actor, {"entity_type": entity_type, "actor_id": actor_id})

    @router.get("/audit/export")
    def export_audit_log(
        request: Request,
        export_format: str = Query(default="csv", pattern="^(csv|xlsx|pdf)$", alias="format"),
        entity_type: str | None = None,
        actor_id: str | None = None,
    ) -> Response:
        actor = actor_with_role(request, ROLE_ADMIN)
        export_file = service.export_audit_log(
            actor,
            {"entity_type": entity_type, "actor_id": actor_id},
            export_format=export_format,
        )
        return Response(
            content=export_file.content,
            media_type=export_file.media_type,
            headers={
                "Content-Disposition": f'attachment; filename="{export_file.file_name}"'
            },
        )

    @router.get("/audit/stats")
    def audit_stats(request: Request) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        return service.get_audit_stats(actor)

    @router.get("/approval-history")
    def approval_history(request: Request) -> list[dict[str, Any]]:
        actor = actor_with_role(request, ROLE_ADMIN)
        return service.get_approval_history(actor)

    @router.get("/approval-history/export")
    def export_approval_history(
        request: Request,
        search: str | None = None,
        status: str | None = None,
        role: str | None = None,
        export_format: str = Query(default="csv", pattern="^(csv|xlsx|pdf)$", alias="format"),
    ) -> Response:
        actor = actor_with_role(request, ROLE_ADMIN)
        export_file = service.export_approval_history(
            actor,
            {
                "search": search,
                "status": status,
                "role": role,
            },
            export_format=export_format,
        )
        return Response(
            content=export_file.content,
            media_type=export_file.media_type,
            headers={
                "Content-Disposition": f'attachment; filename="{export_file.file_name}"'
            },
        )

    @router.post("/ops/sla-scan")
    def run_sla_scan(
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        result = service.run_sla_scan(actor)
        background_tasks.add_task(service.dispatch_pending_notifications)
        return result

    @router.get("/analytics")
    def analytics(request: Request) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_MANAGER)
        return service.get_analytics_summary(actor)

    @router.get("/analytics/reports")
    def report_analytics(
        request: Request,
        dateRange: str = "last-6-months",
        payor: list[str] = Query(default=[]),
        state: list[str] = Query(default=[]),
        lob: list[str] = Query(default=[]),
        status: list[str] = Query(default=[]),
        regulatoryBody: list[str] = Query(default=[]),
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_MANAGER)
        return service.get_report_analytics(
            actor,
            {
                "date_range": dateRange,
                "payor": payor,
                "state": state,
                "lob": lob,
                "status": status,
                "regulatory_body": regulatoryBody,
            },
        )

    @router.post("/analytics/exports")
    def create_analytics_export(
        payload: AnalyticsExportRequest,
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_MANAGER)
        job = service.create_export_job(actor, payload.model_dump(exclude_none=True))
        background_tasks.add_task(service.dispatch_pending_notifications)
        return job

    @router.get("/analytics/exports/{export_job_id}/download")
    def download_analytics_export(
        export_job_id: str,
        request: Request,
    ) -> Response:
        actor = access_granted_actor(request)
        export_download = service.get_export_download(export_job_id, actor)
        if not export_download:
            raise HTTPException(status_code=404, detail="Export not found")
        artifact = export_download["artifact"]
        return Response(
            content=export_download["content"],
            media_type=artifact["mime_type"],
            headers={
                "Content-Disposition": f'attachment; filename="{artifact["file_name"]}"'
            },
        )

    @router.get("/email-templates")
    def email_templates(request: Request) -> list[dict[str, Any]]:
        actor = actor_with_role(request, ROLE_ADMIN)
        return service.list_email_templates(actor)

    @router.post("/email-templates")
    def create_email_template(payload: EmailTemplatePayload, request: Request) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        return service.save_email_template(None, payload.model_dump(exclude_none=True), actor)

    @router.put("/email-templates/{template_id}")
    def update_email_template(
        template_id: str,
        payload: EmailTemplatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = actor_with_role(request, ROLE_ADMIN)
        return service.save_email_template(template_id, payload.model_dump(exclude_none=True), actor)

    @router.put("/email-templates/{template_id}/default")
    def set_default_email_template(template_id: str, request: Request) -> dict[str, str]:
        actor = actor_with_role(request, ROLE_ADMIN)
        service.set_default_email_template(template_id, actor)
        return {"message": "Default email template updated"}

    @router.delete("/email-templates/{template_id}")
    def delete_email_template(template_id: str, request: Request) -> dict[str, str]:
        actor = actor_with_role(request, ROLE_ADMIN)
        try:
            deleted = service.deactivate_email_template(template_id, actor)
        except ValueError as error:
            raise HTTPException(status_code=400, detail=str(error)) from error
        if not deleted:
            raise HTTPException(status_code=404, detail="Email template not found")
        return {"message": "Email template deleted successfully"}

    return router
