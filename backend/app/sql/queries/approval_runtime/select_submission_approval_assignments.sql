-- Breadcrumbs: backend > app > sql > queries > approval runtime > select submission approval assignments
-- Purpose: Load runtime approval assignments for a submission detail package.
-- Public contract: Returns active submission approval assignments ordered by workflow step and assignment order.

SELECT
    id,
    group_id,
    submission_id,
    workflow_step_order,
    workflow_step_name,
    assignment_order,
    assignee_name,
    assignee_email,
    assignee_role,
    assignee_type,
    assignment_target_json,
    is_primary,
    status,
    due_at,
    activated_at,
    resolved_at,
    resolved_action,
    resolved_comments,
    reminder_count,
    last_reminded_at,
    escalated_at,
    escalated_to_json,
    delegated_from_assignment_id,
    delegate_targets_json,
    review_template_id,
    review_link_token_id,
    metadata_json,
    is_active,
    created_at,
    created_by,
    updated_at,
    updated_by
FROM {table}
WHERE submission_id = ?
  AND is_active = 1
ORDER BY workflow_step_order, assignment_order, created_at
