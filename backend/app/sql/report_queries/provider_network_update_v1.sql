-- Breadcrumbs: backend > app > sql > report queries > provider network update v1
-- Purpose: Define the provider network update v1 SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT provider_id, provider_name, specialty, network_status
FROM providers
WHERE quarter = '{QUARTER}'