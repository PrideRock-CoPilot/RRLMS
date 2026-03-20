-- Breadcrumbs: backend > app > sql > report queries > claims analysis report v1
-- Purpose: Define the claims analysis report v1 SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT claim_id, claim_date, claim_amount, processing_status, denial_reason
FROM claims
WHERE claim_month = '{MONTH}'
  AND state = 'NY'