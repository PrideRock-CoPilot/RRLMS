-- Breadcrumbs: backend > app > sql > queries > email > select email template by id
-- Purpose: Define the select email template by id SQL used by the repository layer.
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
WHERE id = ?