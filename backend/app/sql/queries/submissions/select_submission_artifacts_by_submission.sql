SELECT
	id,
	submission_id,
	artifact_name,
	artifact_url,
	artifact_type,
	version,
	uploaded_by,
	uploaded_at,
	file_size,
	status,
	is_active
FROM {table}
WHERE submission_id = ? AND is_active = 1
ORDER BY uploaded_at DESC