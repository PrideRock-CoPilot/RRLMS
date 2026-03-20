# Dynamic Workflow Progression System

Breadcrumbs: WORKFLOW PROGRESSION

## Purpose

Describe the WORKFLOW PROGRESSION contract and maintenance guidance for this repository area.


## Overview

The RRLMS system now supports **dynamic workflow progression**, where workflow steps auto-create as previous steps complete. This enables end users to define complex, dependency-based workflows without manual intervention.

## How It Works

### 1. Workflow Configuration (Frontend)

Users configure workflows in the Report Catalog Form's "Workflow Steps" tab:

- **Step Types**: TASK, APPROVAL, or AUTO_ACTION
- **Dependencies**: Each step can specify `depends_on_step` (references another step's `step_order`)
- **Metadata**: step_name, assignee, SLA days, descriptions, email templates, etc.

Example workflow:
```
Step 1: Data Extraction (TASK) - no dependencies
Step 2: Manager Review (APPROVAL) - depends on Step 1
Step 3: Send Notice (AUTO_ACTION) - depends on Step 2
Step 4: Final Review (TASK) - depends on Step 3
```

### 2. Submission Start (Backend)

When a submission starts (`start_submission` in `submission_service.py`):

1. **Initial Step Creation**: Only creates steps with **no dependencies** (`depends_on_step` is null/empty)
2. **Auto-Completion**: Steps marked `auto_complete=true` are immediately completed
3. **Workflow Progression**: For each auto-completed step, triggers `_progress_workflow()` to create dependent steps

### 3. Dynamic Step Creation (Backend)

The `_progress_workflow()` method is called when:
- A task is marked COMPLETED (`update_submission_task`)
- An approval is APPROVED (`apply_approval_action`)
- An AUTO_ACTION completes at submission start

The method:
1. Retrieves the submission's workflow_steps configuration from report editor
2. Finds all existing tasks/approvals and their completion status
3. Identifies candidate steps where `depends_on_step` equals the just-completed `step_order`
4. Verifies all dependencies are met for each candidate
5. Creates new task or approval records for ready steps
6. For AUTO_ACTION steps, immediately marks as complete and recursively progresses

### 4. Step Lifecycle

```
SUBMISSION START
  ↓
Only independent steps created (no depends_on_step)
  ↓
AUTO_ACTION steps complete immediately → trigger progression
  ↓
USER COMPLETES TASK/APPROVAL
  ↓
System checks for dependent steps → creates them dynamically
  ↓
Repeat until all workflow steps complete
```

## Key Implementation Details

### Modified Methods

1. **`_build_task_records()`** - Only creates tasks with no dependencies
2. **`_build_approval_records()`** - Only creates approvals with no dependencies
3. **`_progress_workflow()`** - NEW: Creates dependent steps when dependencies complete
4. **`update_submission_task()`** - Triggers progression when task completes
5. **`apply_approval_action()`** - Triggers progression when approval approved
6. **`start_submission()`** - Triggers progression for auto-completed initial steps

### Database Considerations

- Tasks and approvals store `step_order` to match back to workflow configuration
- Tasks store `step_type` to distinguish TASK vs AUTO_ACTION
- Approvals include `sla_days` and `is_required` from workflow config

## Testing Scenarios

### Scenario 1: Simple Sequential Workflow
```
Step 1: Data Extraction (TASK) → Step 2: Review (APPROVAL)
```
- Create submission → Step 1 task appears
- Complete Step 1 → Step 2 approval auto-creates

### Scenario 2: Auto-Action Chain
```
Step 1: Send Email (AUTO_ACTION) → Step 2: Send Notice (AUTO_ACTION) → Step 3: Review (TASK)
```
- Create submission → Steps 1, 2, 3 all auto-create immediately (chain reaction)
- Step 3 appears as TODO task

### Scenario 3: Parallel Dependencies
```
Step 1: Extract Data (TASK)
Step 2: Validate Data (TASK) - depends on Step 1
Step 3: Load Data (TASK) - depends on Step 1
```
- Create submission → Step 1 appears
- Complete Step 1 → Steps 2 AND 3 both auto-create

### Scenario 4: Complex Multi-Stage
```
Step 1: Initial Task (TASK)
Step 2: First Approval (APPROVAL) - depends on Step 1
Step 3: Second Task (TASK) - depends on Step 2
Step 4: Final Approval (APPROVAL) - depends on Step 3
```
- Create submission → Step 1 task appears
- Complete Step 1 → Step 2 approval creates
- Approve Step 2 → Step 3 task creates
- Complete Step 3 → Step 4 approval creates

## Backward Compatibility

The system maintains backward compatibility:

- Reports **without** workflow_steps use legacy default tasks (3 hardcoded tasks)
- Reports **without** workflow_steps APPROVAL types fall back to legacy approval_path
- Existing submissions continue working unchanged

## Future Enhancements

Potential improvements:
- Email notification sending when steps auto-create
- Conditional step creation based on submission data
- Step templates for common workflows
- Workflow visualization showing current position and upcoming steps
- SLA calculation relative to previous step completion (instead of submission start)
