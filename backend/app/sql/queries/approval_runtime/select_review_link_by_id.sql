-- Breadcrumbs: backend > app > sql > queries > approval runtime > select review link by id
-- Purpose: Load a review-link token row by its primary identifier.
-- Public contract: Returns the review-link record identified by the bound link id.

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
WHERE id = ?
