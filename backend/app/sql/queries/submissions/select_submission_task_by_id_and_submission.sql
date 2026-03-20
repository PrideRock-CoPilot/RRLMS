-- Breadcrumbs: backend > app > sql > queries > submissions > select submission task by id and submission
-- Purpose: Define the select submission task by id and submission SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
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
WHERE id = ? AND submission_id = ?
