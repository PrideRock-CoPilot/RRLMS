SELECT
    id,
    approval_assignment_id,
    token_hash,
    expires_at,
    revoked_at,
    consumed_at,
    last_validated_at,
    validation_failure_count,
    created_at,
    created_by,
    context_path,
    is_active
FROM {table}
WHERE token_hash = ?
