-- Breadcrumbs: backend > app > sql > queries > access control > select user agreement acceptance by user
-- Purpose: Define the select user agreement acceptance by user SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	user_email,
	agreement_id,
	agreement_version,
	accepted_at,
	ip_address,
	user_agent,
	is_active,
	created_at
FROM {table}
WHERE user_email = ?
  AND is_active = 1
ORDER BY accepted_at DESC