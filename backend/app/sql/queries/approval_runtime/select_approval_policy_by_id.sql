-- Breadcrumbs: backend > app > sql > queries > approval runtime > select approval policy by id
-- Purpose: Fetch one approval policy row for runtime group creation and review flows.
-- Public contract: Returns the approval policy identified by the bound policy id.

SELECT
    id,
    code,
    name,
    description,
    approval_mode,
    any_activation_strategy,
    minimum_approvals,
    reminder_delay_days,
    reminder_interval_days,
    escalation_delay_days,
    escalation_targets_json,
    default_delegate_targets_json,
    is_active,
    created_at,
    created_by,
    updated_at,
    updated_by
FROM {table}
WHERE id = ?
