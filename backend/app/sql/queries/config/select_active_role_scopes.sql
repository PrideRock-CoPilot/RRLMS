SELECT
	id,
	principal,
	role,
	lob,
	state,
	submission_state,
	is_active,
	created_at,
	updated_at
FROM {table}
WHERE is_active = 1
ORDER BY principal ASC