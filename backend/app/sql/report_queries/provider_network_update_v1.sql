-- Breadcrumbs: backend > app > sql > report queries > provider network update v1
-- Purpose: Seed template for the provider network update report definition.
-- Public contract: Stored as display text in RRLMS_REPORT_SQL_QUERIES. Never executed directly.
-- Named parameters use :param syntax. Do not use Python .format() on this text.
SELECT provider_id, provider_name, specialty, network_status
FROM providers
WHERE quarter = :quarter