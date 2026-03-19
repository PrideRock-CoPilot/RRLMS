SELECT claim_id, claim_date, claim_amount, processing_status, denial_reason
FROM claims
WHERE claim_month = '{MONTH}'
  AND state = 'NY'