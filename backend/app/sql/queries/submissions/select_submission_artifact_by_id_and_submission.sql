-- Breadcrumbs: backend > app > sql > queries > submissions > select submission artifact by id and submission
-- Purpose: Define the select submission artifact by id and submission SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	submission_id,
	artifact_name,
	artifact_url,
	artifact_type,
	version,
	uploaded_by,
	uploaded_at,
	file_size,
	status,
	is_active
FROM {table}
WHERE id = ? AND submission_id = ?