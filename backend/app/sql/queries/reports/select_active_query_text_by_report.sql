SELECT query_text
FROM {table}
WHERE report_id = ? AND is_active = 1
ORDER BY created_at DESC
LIMIT 1