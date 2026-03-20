-- Breadcrumbs: backend > app > sql > queries > reports > select report sql queries by report
-- Purpose: Define the select report sql queries by report SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	report_id,
	query_text,
	version,
	change_description,
	created_at,
	created_by,
	is_active
FROM {table}
WHERE report_id = ?
ORDER BY created_at DESC