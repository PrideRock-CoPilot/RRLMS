-- Breadcrumbs: backend > app > sql > queries > config > select notification event by id
-- Purpose: Define the select notification event by id SQL used by the repository layer.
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
WHERE id = ?
