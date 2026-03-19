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