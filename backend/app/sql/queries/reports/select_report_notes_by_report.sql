SELECT
	id,
	report_id,
	content,
	author,
	created_at,
	is_pinned,
	is_active
FROM {table}
WHERE report_id = ? AND is_active = 1
ORDER BY created_at DESC