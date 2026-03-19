SELECT member_id, enrollment_date, plan_type, premium_amount, status
FROM enrollment
WHERE period = '{PERIOD}'
  AND state = '{STATE}'
  AND payor = '{PAYOR}'
ORDER BY enrollment_date DESC