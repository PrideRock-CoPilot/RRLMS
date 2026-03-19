SELECT
	id,
	report_id,
	tab_context,
	content,
	author,
	author_role,
	created_at,
	is_active
FROM {table}
WHERE report_id = ? AND is_active = 1
ORDER BY created_at DESC