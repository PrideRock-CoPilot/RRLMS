-- Breadcrumbs: backend > app > sql > queries > shared > update record by id
-- Purpose: Define the update record by id SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
UPDATE {table}
SET {assignments}
WHERE id = ?