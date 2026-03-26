-- Breadcrumbs: backend > app > sql > queries > requests > select adhoc request by id
-- Purpose: Define the ad hoc request lookup SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    business_id,
    request_type,
    source,
    origin_channel,
    requester_name,
    requester_email,
    state_contact_name,
    state_contact_email,
    related_report_id,
    related_report_name,
    impacted_staff_json,
    due_date,
    request_detail,
    status,
    resolution_summary,
    submit_elsewhere,
    owner_name,
    created_at,
    created_by,
    updated_at,
    updated_by,
    closed_at,
    is_active
FROM {table}
WHERE id = ? AND is_active = 1
