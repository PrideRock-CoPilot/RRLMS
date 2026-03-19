SELECT
	id,
	entity_type,
	entity_id,
	action,
	actor_id,
	actor_name,
	actor_role,
	reason,
	comments,
	changes_json,
	created_at
FROM {table}
ORDER BY created_at DESC