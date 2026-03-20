-- Breadcrumbs: backend > app > sql > queries > shared > select count
-- Purpose: Define the select count SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT COUNT(*) AS total
FROM {table}