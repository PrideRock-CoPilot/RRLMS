-- Breadcrumbs: backend > app > sql > queries > shared > deactivate record by id
-- Purpose: Define the deactivate record by id SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
UPDATE {table}
SET is_active = 0
WHERE id = ?