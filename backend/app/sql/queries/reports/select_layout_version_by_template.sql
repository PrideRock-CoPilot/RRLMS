-- Breadcrumbs: backend > app > sql > queries > reports > select layout version by template
-- Purpose: Define the select layout version by template SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT version
FROM {table}
WHERE id = ?