-- Breadcrumbs: backend > app > sql > queries > config > select active notification events
-- Purpose: Define the select active notification events SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	trigger_event,
	channel,
	recipients,
	subject,
	body,
	status,
	attempts,
	related_entity_type,
	related_entity_id,
	error_message,
	created_at,
	updated_at,
	sent_at,
	created_by,
	is_active
FROM {table}
WHERE is_active = 1
ORDER BY created_at DESC

