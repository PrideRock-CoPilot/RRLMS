-- Breadcrumbs: backend > app > sql > queries > submissions > select submission approvals by submission
-- Purpose: Define the select submission approvals by submission SQL used by the repository layer.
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
	sla_days,
	is_required,
	is_active
FROM {table}
WHERE submission_id = ? AND is_active = 1
ORDER BY step_order ASC
