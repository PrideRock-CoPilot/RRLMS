SELECT
	id,
	name,
	email,
	role,
	is_active,
	created_at,
	updated_at
FROM {table}
WHERE is_active = 1
ORDER BY name ASC