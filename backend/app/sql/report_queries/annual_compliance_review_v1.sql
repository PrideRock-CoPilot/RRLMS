-- Breadcrumbs: backend > app > sql > report queries > annual compliance review v1
-- Purpose: Define the annual compliance review v1 SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT compliance_area, status, findings, remediation_plan
FROM compliance_reviews
WHERE review_year = '{YEAR}'