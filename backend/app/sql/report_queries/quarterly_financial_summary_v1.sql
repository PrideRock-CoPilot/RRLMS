SELECT quarter, total_revenue, total_expenses, net_income, member_count
FROM financial_summary
WHERE quarter = '{QUARTER}'
  AND state = 'TX'