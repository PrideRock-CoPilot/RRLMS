-- Breadcrumbs: backend > app > sql > queries > analytics > select active export jobs
-- Purpose: Define the select active export jobs SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	requested_at,
	job_type,
	format,
	status,
	runs,
	requested_by,
	requested_by_actor_email,
	download_url,
	is_active
FROM {table}
WHERE is_active = 1
ORDER BY requested_at DESC
