-- Breadcrumbs: backend > app > sql > report queries > monthly enrollment report v1
-- Purpose: Define the monthly enrollment report v1 SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT member_id, enrollment_date, plan_type, status
FROM enrollment
WHERE period = '{PERIOD}'
  AND state = '{STATE}'
ORDER BY enrollment_date DESC