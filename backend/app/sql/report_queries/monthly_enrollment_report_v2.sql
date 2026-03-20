-- Breadcrumbs: backend > app > sql > report queries > monthly enrollment report v2
-- Purpose: Define the monthly enrollment report v2 SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT member_id, enrollment_date, plan_type, premium_amount, status
FROM enrollment
WHERE period = '{PERIOD}'
  AND state = '{STATE}'
  AND payor = '{PAYOR}'
ORDER BY enrollment_date DESC