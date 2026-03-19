SELECT
	id,
	name,
	subject,
	logo_url,
	brand_color,
	blocks_json,
	is_default,
	created_by,
	created_at,
	updated_at,
	is_active
FROM {table}
WHERE is_active = 1
ORDER BY is_default DESC, updated_at DESC