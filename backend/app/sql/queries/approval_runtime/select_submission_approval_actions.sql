-- Breadcrumbs: backend > app > sql > queries > approval runtime > select submission approval actions
-- Purpose: Load all approval actions recorded for one submission runtime.
-- Public contract: Returns active submission approval actions ordered newest first for the bound submission id.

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
WHERE submission_id = ?
  AND is_active = 1
ORDER BY created_at DESC, id DESC
