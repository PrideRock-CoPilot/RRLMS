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
WHERE requester_email = ?
ORDER BY submitted_at DESC