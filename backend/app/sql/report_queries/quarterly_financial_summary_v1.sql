-- Breadcrumbs: backend > app > sql > report queries > quarterly financial summary v1
-- Purpose: Define the quarterly financial summary v1 SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT quarter, total_revenue, total_expenses, net_income, member_count
FROM financial_summary
WHERE quarter = '{QUARTER}'
  AND state = 'TX'