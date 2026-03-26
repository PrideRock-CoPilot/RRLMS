-- Breadcrumbs: backend > app > sql > queries > submissions > select submission external events by submission
-- Purpose: Define the submission external event lookup SQL used by the repository layer.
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
WHERE submission_id = ? AND is_active = 1
ORDER BY event_date DESC, created_at DESC
