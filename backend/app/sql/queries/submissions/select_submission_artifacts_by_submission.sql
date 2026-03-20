-- Breadcrumbs: backend > app > sql > queries > submissions > select submission artifacts by submission
-- Purpose: Define the select submission artifacts by submission SQL used by the repository layer.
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
WHERE submission_id = ? AND is_active = 1
ORDER BY uploaded_at DESC