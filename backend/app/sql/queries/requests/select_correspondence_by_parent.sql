-- Breadcrumbs: backend > app > sql > queries > requests > select correspondence by parent
-- Purpose: Define the correspondence lookup SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    parent_entity_type,
    parent_entity_id,
    direction,
    channel,
    occurred_at,
    participants_json,
    subject,
    summary,
    external_message_id,
    external_thread_id,
    evidence_url,
    created_at,
    created_by,
    updated_at,
    updated_by,
    is_active
FROM {table}
WHERE parent_entity_type = ? AND parent_entity_id = ? AND is_active = 1
ORDER BY occurred_at DESC, created_at DESC
