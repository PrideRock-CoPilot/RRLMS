-- Breadcrumbs: backend > app > sql > queries > approval runtime > select delivery attempts by event
-- Purpose: Load notification delivery attempts for one approval notification event.
-- Public contract: Returns active delivery attempts ordered newest first for the bound notification event id.

SELECT
    id,
    notification_event_id,
    provider,
    channel,
    status,
    attempt_number,
    provider_message_id,
    error_message,
    created_at,
    completed_at,
    is_active
FROM {table}
WHERE notification_event_id = ?
  AND is_active = 1
ORDER BY attempt_number DESC, created_at DESC
