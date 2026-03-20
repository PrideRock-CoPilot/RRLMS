-- Breadcrumbs: backend > app > sql > queries > config > select active holidays
-- Purpose: Define the select active holidays SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	calendar_code,
	market_state,
	name,
	holiday_date,
	is_recurring,
	is_active,
	created_at,
	updated_at
FROM {table}
WHERE is_active = 1
ORDER BY market_state ASC, holiday_date ASC