SELECT compliance_area, status, findings, remediation_plan
FROM compliance_reviews
WHERE review_year = '{YEAR}'