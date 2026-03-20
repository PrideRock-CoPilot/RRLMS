-- Breadcrumbs: backend > app > sql > queries > reports > select report storage links by report
-- Purpose: Define the select report storage links by report SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	report_id,
	link_type,
	link_url,
	link_name,
	description,
	created_at,
	is_active
FROM {table}
WHERE report_id = ? AND is_active = 1
ORDER BY created_at DESC