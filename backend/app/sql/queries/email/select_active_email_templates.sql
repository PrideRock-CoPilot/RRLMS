-- Breadcrumbs: backend > app > sql > queries > email > select active email templates
-- Purpose: Define the select active email templates SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	name,
	subject,
	logo_url,
	brand_color,
	blocks_json,
	is_default,
	created_by,
	created_at,
	updated_at,
	is_active
FROM {table}
WHERE is_active = 1
ORDER BY is_default DESC, updated_at DESC