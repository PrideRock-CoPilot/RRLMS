SELECT
	id,
	submission_id,
	step_order,
	step_name,
	approver_name,
	approver_role,
	status,
	approved_at,
	comments,
	is_active
FROM {table}
WHERE is_active = 1
ORDER BY approved_at DESC, step_order ASC