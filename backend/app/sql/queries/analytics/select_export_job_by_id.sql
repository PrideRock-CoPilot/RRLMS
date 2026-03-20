-- Breadcrumbs: backend > app > sql > queries > analytics > select export job by id
-- Purpose: Define the select export job by id SQL used by the repository layer.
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
WHERE id = ?
