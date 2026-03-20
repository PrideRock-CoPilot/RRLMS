-- Breadcrumbs: backend > app > sql > queries > submissions > select submission instance lookup
-- Purpose: Define the select submission instance lookup SQL used by the repository layer.
-- Public contract: Provides a parameterized SQL source file consumed by repository helpers.
SELECT
    id,
    submission_id,
    report_id,
    report_name,
    payor,
    state,
    lob,
    workflow_state,
    due_to_state,
    created_at
FROM {table}
