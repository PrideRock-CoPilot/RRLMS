-- Breadcrumbs: backend > app > sql > queries > submissions > select submission comments by submission
-- Purpose: Define the select submission comments by submission SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	submission_id,
	author,
	author_role,
	content,
	created_at,
	is_active
FROM {table}
WHERE submission_id = ? AND is_active = 1
ORDER BY created_at ASC