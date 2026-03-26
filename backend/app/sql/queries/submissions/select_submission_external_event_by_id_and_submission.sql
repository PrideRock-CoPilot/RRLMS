-- Breadcrumbs: backend > app > sql > queries > submissions > select submission external event by id and submission
-- Purpose: Define the submission external event-by-id SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    submission_id,
    stage,
    event_date,
    summary,
    metadata_json,
    created_at,
    created_by,
    is_active
FROM {table}
WHERE id = ? AND submission_id = ? AND is_active = 1
