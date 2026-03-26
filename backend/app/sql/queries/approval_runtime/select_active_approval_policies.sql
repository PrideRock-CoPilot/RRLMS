-- Breadcrumbs: backend > app > sql > queries > approval runtime > select active approval policies
-- Purpose: List active approval policies for runtime administration and assignment orchestration.
-- Public contract: Returns active approval policy rows ordered by policy code.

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
WHERE is_active = 1
ORDER BY code
