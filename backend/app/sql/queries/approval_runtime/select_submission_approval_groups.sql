-- Breadcrumbs: backend > app > sql > queries > approval runtime > select submission approval groups
-- Purpose: Load runtime approval groups for a submission detail package.
-- Public contract: Returns active submission approval groups ordered by workflow step and creation time.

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
WHERE submission_id = ?
  AND is_active = 1
ORDER BY workflow_step_order, created_at
