-- Breadcrumbs: backend > app > sql > queries > submissions > select active submission instances
-- Purpose: Define the select active submission instances SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	submission_id,
	report_id,
	report_name,
	payor,
	state,
	lob,
	regulatory_body,
	frequency,
	period_start,
	period_end,
	workflow_state,
	internal_data_ready,
	idd,
	due_to_plan,
	due_to_state,
	submitted_date,
	assigned_analyst,
	risk_level,
	days_until_due,
	report_format,
	layout_version,
	status,
	created_at,
	created_by,
	updated_at,
	is_active
FROM {table}
WHERE is_active = 1
ORDER BY due_to_state ASC