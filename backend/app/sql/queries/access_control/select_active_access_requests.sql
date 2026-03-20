-- Breadcrumbs: backend > app > sql > queries > access control > select active access requests
-- Purpose: Define the select active access requests SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	requester_email,
	requester_name,
	requested_role,
	business_justification,
	manager_email,
	request_status,
	submitted_at,
	reviewed_at,
	reviewed_by,
	reviewer_comments,
	approved_role,
	is_active,
	created_at,
	updated_at
FROM {table}
WHERE is_active = 1
ORDER BY submitted_at DESC