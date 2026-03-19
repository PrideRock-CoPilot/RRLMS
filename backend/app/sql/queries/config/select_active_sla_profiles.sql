SELECT
	id,
	code,
	name,
	description,
	review_days,
	submission_days,
	active,
	created_at,
	updated_at
FROM {table}
WHERE active = 1
ORDER BY code ASC