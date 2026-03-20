# RRLMS SQL Layout

Breadcrumbs: backend > app > sql > README

## Purpose

Describe the README contract and maintenance guidance for this repository area.


Production data-access SQL for the Python backend lives under `backend/app/sql/queries/`.

Seeded report-definition extraction queries live under `backend/app/sql/report_queries/`.

Rules:
- Every backend insert, update, and select statement must be defined in its own `.sql` file.
- Query files are grouped by domain (`reports`, `submissions`, `config`, `audit`, `email`, `analytics`) plus `shared` templates for generic persistence operations.
- Repository code in `backend/app/repositories/` loads these files through `backend/app/sql/query_store.py` instead of embedding SQL inline.
- Seed data that ships report SQL definitions loads those statements from `backend/app/sql/report_queries/` instead of hardcoding them in Python.
- Production `SELECT` statements must enumerate columns explicitly; `SELECT *` is not allowed in committed application queries.
- For Azure Databricks Python access, keep the connector on `databricks-sql-connector` `3.0.0+` and use native positional parameters with `?` markers plus parameter sequences instead of interpolating values into SQL text.
- Table naming and storage type categorization are centralized in `backend/app/sql/table_config.py` (Lakebase vs lakehouse/Delta).
- For backward compatibility, table name constants remain in `backend/app/sql/table_names.py`, but new code should prefer `table_config.py` for richer metadata.
- All RRLMS-owned tables use the `RRLMS_` prefix for safe coexistence in shared Unity Catalog schemas.

## Table Storage Strategy

RRLMS tables are categorized by workload characteristics in `table_config.py`:

**Lakebase tables** (transactional/OLTP workloads):
- High referential integrity requirements
- Point queries and updates with low latency
- Examples: users, config, SLA profiles, holidays, notifications, email templates, report definitions, submission instances, tasks, approvals

**Lakehouse tables** (analytical/time-series workloads):
- Append-heavy audit trails and activity logs
- High-volume comment and collaboration streams
- Analytical queries and temporal scans
- Examples: audit_log, submission_activity, comments, notes, export jobs

When `RRLMS_ENABLE_LAKEBASE=true`, transactional tables use Lakebase for ACID guarantees and relational integrity. When false (default), all tables use Delta format in Unity Catalog with application-enforced constraints.

The app can operate in either mode without code changes. Table categorization guides future migration strategy and informs query optimization patterns.

This structure is intentional: query changes should usually be made by editing a single SQL file, not by searching through Python repository code.

## Full Schema DDL

If you need to provision the full current application schema outside the Python bootstrap path, use:

- `backend/app/sql/ddl/create_all_tables.sql`

That file is generated from `backend/app/sql/bootstrap.py`, which remains the schema source of truth for the running backend.

To refresh the checked-in DDL after schema changes:

```powershell
python scripts/generate_schema_sql.py --catalog main --schema rrlms
```

Use different `--catalog` and `--schema` values if your Databricks deployment target differs from `main.rrlms`.
