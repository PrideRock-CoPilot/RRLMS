SELECT
	id,
	submission_id,
	task_name,
	status,
	assignee,
	due_date,
	created_at,
	completed_at,
	description,
	step_order,
	step_type,
	is_active
FROM {table}
WHERE submission_id = ? AND is_active = 1
ORDER BY created_at ASC
