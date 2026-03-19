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
	sla_days,
	is_required,
	is_active
FROM {table}
WHERE id = ? AND submission_id = ?
