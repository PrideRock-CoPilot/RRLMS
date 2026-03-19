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
