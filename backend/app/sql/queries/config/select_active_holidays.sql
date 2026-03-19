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