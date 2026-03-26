-- Breadcrumbs: backend > app > sql > queries > submissions > select submission corrective action by id and submission
-- Purpose: Define the submission corrective action-by-id SQL used by the repository layer.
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
WHERE id = ? AND submission_id = ? AND is_active = 1
