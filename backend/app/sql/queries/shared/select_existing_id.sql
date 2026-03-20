-- Breadcrumbs: backend > app > sql > queries > shared > select existing id
-- Purpose: Define the select existing id SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT id
FROM {table}
WHERE id = ?