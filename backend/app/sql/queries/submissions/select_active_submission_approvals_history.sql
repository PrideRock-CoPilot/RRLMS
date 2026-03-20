-- Breadcrumbs: backend > app > sql > queries > submissions > select active submission approvals history
-- Purpose: Define the select active submission approvals history SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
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