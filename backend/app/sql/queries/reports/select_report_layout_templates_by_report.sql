-- Breadcrumbs: backend > app > sql > queries > reports > select report layout templates by report
-- Purpose: Define the select report layout templates by report SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	report_id,
	template_name,
	version,
	delimiter,
	include_headers,
	custom_header_row,
	include_footers,
	footer_content,
	filename_pattern,
	sections_json,
	effective_date,
	expiration_date,
	created_at,
	created_by,
	is_active
FROM {table}
WHERE report_id = ?
ORDER BY created_at DESC