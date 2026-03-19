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
WHERE is_active = 1
