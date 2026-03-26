-- Breadcrumbs: backend > app > sql > queries > submissions > select submission attestation by id and submission
-- Purpose: Define the submission attestation-by-id SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    submission_id,
    attestation_type,
    requested_role,
    requested_from,
    due_at,
    status,
    comments,
    responded_at,
    bypass_reason,
    created_at,
    created_by,
    updated_at,
    updated_by,
    is_active
FROM {table}
WHERE id = ? AND submission_id = ? AND is_active = 1
