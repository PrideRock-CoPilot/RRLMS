-- Breadcrumbs: backend > app > sql > queries > access control > select active user agreements
-- Purpose: Define the select active user agreements SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	agreement_type,
	title,
	content,
	version,
	effective_from,
	effective_until,
	requires_acceptance,
	is_active,
	created_at,
	updated_at,
	created_by,
	updated_by
FROM {table}
WHERE is_active = 1
ORDER BY effective_from DESC, created_at DESC