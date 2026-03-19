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
