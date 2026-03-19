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

