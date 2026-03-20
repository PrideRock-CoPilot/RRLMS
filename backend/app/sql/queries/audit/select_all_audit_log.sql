-- Breadcrumbs: backend > app > sql > queries > audit > select all audit log
-- Purpose: Define the select all audit log SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	entity_type,
	entity_id,
	action,
	actor_id,
	actor_name,
	actor_role,
	reason,
	comments,
	changes_json,
	created_at
FROM {table}
ORDER BY created_at DESC