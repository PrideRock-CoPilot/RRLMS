SELECT
	id,
	code,
	name,
	trigger_event,
	channel,
	recipients,
	enabled,
	is_active,
	created_at,
	updated_at
FROM {table}
WHERE is_active = 1
ORDER BY code ASC