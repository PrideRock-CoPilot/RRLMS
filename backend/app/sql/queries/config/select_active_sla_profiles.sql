-- Breadcrumbs: backend > app > sql > queries > config > select active sla profiles
-- Purpose: Define the select active sla profiles SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	code,
	name,
	description,
	review_days,
	submission_days,
	active,
	created_at,
	updated_at
FROM {table}
WHERE active = 1
ORDER BY code ASC