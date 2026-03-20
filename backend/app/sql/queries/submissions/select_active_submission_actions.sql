-- Breadcrumbs: backend > app > sql > queries > submissions > select active submission actions
-- Purpose: Define the select active submission actions SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    submission_id,
    action_type,
    reason,
    effective_date,
    comments,
    metadata_json,
    created_at,
    created_by,
    is_active
FROM {table}
WHERE is_active = 1
ORDER BY created_at DESC
