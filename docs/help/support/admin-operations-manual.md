# Admin And Operations Manual

Breadcrumbs: docs > help > support

## Purpose

This guide explains what administrators and platform operators should change carefully, what should stay explicit, and how to prepare safe training environments.

## Access model

- Databricks or Microsoft Entra group mappings should remain the primary production access model.
- Direct user assignments are controlled exceptions.
- Access requests should be reviewed using least-privilege decisions.
- Published user agreements can gate access and should be managed intentionally.

## Explicit operations only

Seed flows, demo preparation, and heavy operational tasks must remain operator-run actions. They must not be hidden behind app startup.

Use these explicit commands:

- `python scripts/seed_runtime.py` for the standard dummy dataset
- `python scripts/seed_showcase_demo.py` for the Help Center showcase overlay
- `python scripts/seed_access_review_demo.py` for managed-access review scenarios
- `python scripts/seed_ui_volume_runtime.py` when large-list verification is required

## Demo preparation

The showcase demo depends on deterministic records and stable role personas. Re-run the showcase seed instead of manually editing demo records.
