-- Breadcrumbs: backend > app > sql > queries > access control > select active role assignments
-- Purpose: Define the select active role assignments SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	assignment_type,
	principal_identifier,
	role_name,
	effective_from,
	effective_until,
	reason,
	is_active,
	created_at,
	updated_at,
	created_by,
	updated_by
FROM {table}
WHERE is_active = 1
ORDER BY assignment_type ASC, principal_identifier ASC, effective_from DESC