-- Breadcrumbs: backend > app > sql > report queries > annual compliance review v1
-- Purpose: Seed template for the annual compliance review report definition.
-- Public contract: Stored as display text in RRLMS_REPORT_SQL_QUERIES. Never executed directly.
-- Named parameters use :param syntax. Do not use Python .format() on this text.
SELECT compliance_area, status, findings, remediation_plan
FROM compliance_reviews
WHERE review_year = :year