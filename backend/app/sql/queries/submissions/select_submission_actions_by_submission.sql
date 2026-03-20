-- Breadcrumbs: backend > app > sql > queries > submissions > select submission actions by submission
-- Purpose: Define the select submission actions by submission SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	submission_id,
	action_type,
	reason,
	effective_date,
	comments,
	metadata_json,
	created_at,
	created_by,
	is_active
FROM {table}
WHERE submission_id = ?
  AND is_active = 1
ORDER BY created_at DESC
