SELECT
	id,
	agreement_type,
	title,
	content,
	version,
	effective_from,
	effective_until,
	requires_acceptance,
	is_active,
	created_at,
	updated_at,
	created_by,
	updated_by
FROM {table}
WHERE is_active = 1
ORDER BY effective_from DESC, created_at DESC