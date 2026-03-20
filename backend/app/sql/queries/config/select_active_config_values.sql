-- Breadcrumbs: backend > app > sql > queries > config > select active config values
-- Purpose: Define the select active config values SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	config_type,
	value_key,
	display_value,
	start_date,
	end_date,
	created_by,
	created_at,
	is_active
FROM {table}
WHERE is_active = 1
ORDER BY config_type ASC, display_value ASC