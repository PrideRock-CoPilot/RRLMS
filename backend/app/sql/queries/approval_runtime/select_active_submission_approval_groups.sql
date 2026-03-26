-- Breadcrumbs: backend > app > sql > queries > approval runtime > select active submission approval groups
-- Purpose: Define the active native approval-group query used by runtime and submission package reads.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    submission_id,
    workflow_step_order,
    workflow_step_name,
    group_key,
    group_label,
    approval_policy_id,
    approval_mode,
    any_activation_strategy,
    minimum_approvals,
    status,
    due_at,
    activated_at,
    resolved_at,
    resolved_action,
    escalation_targets_json,
    metadata_json,
    is_active,
    created_at,
    created_by,
    updated_at,
    updated_by
FROM {table}
WHERE is_active = 1
ORDER BY submission_id, workflow_step_order, created_at
