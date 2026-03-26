-- Breadcrumbs: backend > app > sql > queries > requests > select report change request by id
-- Purpose: Define the report change request lookup SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    business_id,
    request_kind,
    source,
    origin_channel,
    requester_name,
    requester_email,
    state_contact_name,
    state_contact_email,
    target_report_id,
    target_report_name,
    due_date,
    requested_changes_summary,
    status,
    implementation_outcome,
    implemented_report_id,
    owner_name,
    created_at,
    created_by,
    updated_at,
    updated_by,
    closed_at,
    is_active
FROM {table}
WHERE id = ? AND is_active = 1
