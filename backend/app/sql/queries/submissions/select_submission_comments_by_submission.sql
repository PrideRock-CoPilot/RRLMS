SELECT
	id,
	submission_id,
	author,
	author_role,
	content,
	created_at,
	is_active
FROM {table}
WHERE submission_id = ? AND is_active = 1
ORDER BY created_at ASC