SELECT member_id, enrollment_date, plan_type, status
FROM enrollment
WHERE period = '{PERIOD}'
  AND state = '{STATE}'
ORDER BY enrollment_date DESC