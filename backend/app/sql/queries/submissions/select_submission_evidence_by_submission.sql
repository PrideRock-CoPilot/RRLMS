-- Breadcrumbs: backend > app > sql > queries > submissions > select submission evidence by submission
-- Purpose: Define the submission evidence lookup SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    submission_id,
    external_event_id,
    evidence_type,
    storage_provider,
    reference_url,
    checksum_hash,
    captured_at,
    captured_by,
    retention_until,
    description,
    created_at,
    created_by,
    updated_at,
    updated_by,
    is_active
FROM {table}
WHERE submission_id = ? AND is_active = 1
ORDER BY captured_at DESC, created_at DESC
