-- Breadcrumbs: backend > app > sql > report queries > claims analysis report v1
-- Purpose: Seed template for the claims analysis report definition.
-- Public contract: Stored as display text in RRLMS_REPORT_SQL_QUERIES. Never executed directly.
-- Named parameters use :param syntax. Do not use Python .format() on this text.
SELECT claim_id, claim_date, claim_amount, processing_status, denial_reason
FROM claims
WHERE claim_month = :month
  AND state = 'NY'