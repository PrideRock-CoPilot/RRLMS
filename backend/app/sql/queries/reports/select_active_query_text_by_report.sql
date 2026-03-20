-- Breadcrumbs: backend > app > sql > queries > reports > select active query text by report
-- Purpose: Define the select active query text by report SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT query_text
FROM {table}
WHERE report_id = ? AND is_active = 1
ORDER BY created_at DESC
LIMIT 1