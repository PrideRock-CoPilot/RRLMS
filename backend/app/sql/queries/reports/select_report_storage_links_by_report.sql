SELECT
	id,
	report_id,
	link_type,
	link_url,
	link_name,
	description,
	created_at,
	is_active
FROM {table}
WHERE report_id = ? AND is_active = 1
ORDER BY created_at DESC