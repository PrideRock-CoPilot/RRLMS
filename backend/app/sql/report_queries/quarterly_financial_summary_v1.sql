-- Breadcrumbs: backend > app > sql > report queries > quarterly financial summary v1
-- Purpose: Seed template for the quarterly financial summary report definition.
-- Public contract: Stored as display text in RRLMS_REPORT_SQL_QUERIES. Never executed directly.
-- Named parameters use :param syntax. Do not use Python .format() on this text.
SELECT quarter, total_revenue, total_expenses, net_income, member_count
FROM financial_summary
WHERE quarter = :quarter
  AND state = 'TX'