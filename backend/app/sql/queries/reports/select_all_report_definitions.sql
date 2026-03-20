-- Breadcrumbs: backend > app > sql > queries > reports > select all report definitions
-- Purpose: Define the select all report definitions SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
	id,
	report_name,
	payor,
	state,
	lob,
	regulatory_body,
	frequency,
	due_day,
	sla_profile_id,
	description,
	submission_channel,
	selected_layout_template_id,
	report_formats_json,
	approval_path_json,
	workflow_steps_json,
	workflow_timeline_json,
	email_template_id,
	is_active,
	created_at,
	created_by,
	updated_at,
	updated_by,
	deactivated_at,
	deactivated_by
FROM {table}
ORDER BY report_name ASC
