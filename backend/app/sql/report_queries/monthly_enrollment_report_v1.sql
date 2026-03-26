-- Breadcrumbs: backend > app > sql > report queries > monthly enrollment report v1
-- Purpose: Seed template for the monthly enrollment report v1 definition.
-- Public contract: Stored as display text in RRLMS_REPORT_SQL_QUERIES. Never executed directly.
-- Named parameters use :param syntax. Do not use Python .format() on this text.
SELECT member_id, enrollment_date, plan_type, status
FROM enrollment
WHERE period = :period
  AND state = :state
ORDER BY enrollment_date DESC