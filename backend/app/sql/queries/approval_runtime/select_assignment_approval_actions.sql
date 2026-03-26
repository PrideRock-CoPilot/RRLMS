-- Breadcrumbs: backend > app > sql > queries > approval runtime > select assignment approval actions
-- Purpose: Load approval actions recorded against a specific approval assignment.
-- Public contract: Returns active assignment actions ordered newest first for the bound assignment id.

SELECT
    id,
    submission_id,
    group_id,
    assignment_id,
    action_type,
    actor_id,
    actor_name,
    actor_email,
    actor_role,
    comments,
    metadata_json,
    created_at,
    is_active
FROM {table}
WHERE assignment_id = ?
  AND is_active = 1
ORDER BY created_at DESC, id DESC
