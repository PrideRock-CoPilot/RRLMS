-- Breadcrumbs: backend > app > sql > queries > submissions > select submission activity by submission
-- Purpose: Define the select submission activity by submission SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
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