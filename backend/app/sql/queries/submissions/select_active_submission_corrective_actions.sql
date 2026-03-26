-- Breadcrumbs: backend > app > sql > queries > submissions > select active submission corrective actions
-- Purpose: Define the active submission corrective action listing SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    submission_id,
    external_event_id,
    issue_source,
    issue_identified_at,
    resubmission_reason,
    resubmission_due_date,
    corrective_action_summary,
    resolution_summary,
    closed_at,
    created_at,
    created_by,
    updated_at,
    updated_by,
    is_active
FROM {table}
WHERE is_active = 1
ORDER BY resubmission_due_date, created_at DESC
