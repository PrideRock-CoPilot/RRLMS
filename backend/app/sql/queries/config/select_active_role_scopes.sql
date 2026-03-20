-- Breadcrumbs: backend > app > sql > queries > config > select active role scopes
-- Purpose: Define the select active role scopes SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	principal,
	role,
	lob,
	state,
	submission_state,
	is_active,
	created_at,
	updated_at
FROM {table}
WHERE is_active = 1
ORDER BY principal ASC