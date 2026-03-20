-- Breadcrumbs: backend > app > sql > queries > shared > select ids by parent
-- Purpose: Define the select ids by parent SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT id
FROM {table}
WHERE {parent_field} = ?