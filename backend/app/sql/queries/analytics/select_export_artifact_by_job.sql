-- Breadcrumbs: backend > app > sql > queries > analytics > select export artifact by job
-- Purpose: Define the select export artifact by job SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	export_job_id,
	file_name,
	mime_type,
	content_text,
	created_at,
	is_active
FROM {table}
WHERE export_job_id = ?
  AND is_active = 1
ORDER BY created_at DESC

