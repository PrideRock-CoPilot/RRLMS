SELECT
	id,
	submission_id,
	action,
	actor,
	timestamp,
	details,
	is_active
FROM {table}
WHERE submission_id = ? AND is_active = 1
ORDER BY timestamp DESC