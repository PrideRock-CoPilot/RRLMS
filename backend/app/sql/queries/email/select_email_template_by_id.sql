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
WHERE id = ?