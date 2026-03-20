-- Breadcrumbs: backend > app > sql > queries > config > select active notification rules
-- Purpose: Define the select active notification rules SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	code,
	name,
	trigger_event,
	channel,
	recipients,
	enabled,
	is_active,
	created_at,
	updated_at
FROM {table}
WHERE is_active = 1
ORDER BY code ASC