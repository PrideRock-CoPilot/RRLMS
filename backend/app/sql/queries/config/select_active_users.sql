-- Breadcrumbs: backend > app > sql > queries > config > select active users
-- Purpose: Define the select active users SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	name,
	email,
	role,
	is_active,
	created_at,
	updated_at
FROM {table}
WHERE is_active = 1
ORDER BY name ASC