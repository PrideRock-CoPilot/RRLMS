# RRLMS Database Documentation

Breadcrumbs: DATABASE

## Purpose

Describe the DATABASE contract and maintenance guidance for this repository area.


## Overview
The RRLMS (Regulatory Reporting Lifecycle Management System) now runs on a Python backend that can use SQLite for local development and Databricks SQL in the target environment.

## Query Organization

Production backend data-access queries now live under `backend/app/sql/queries/`.

- Each insert, update, and select statement is stored in its own `.sql` file.
- Query files are grouped by backend domain such as `reports`, `submissions`, `config`, `audit`, `email`, and `analytics`.
- Shared persistence templates live in `backend/app/sql/queries/shared/`.
- Python repositories load these query files through `backend/app/sql/query_store.py` instead of embedding operational SQL inline.

This document still contains schema notes below, but the production source of truth for backend query organization is the `backend/app/sql/` tree. The legacy Node/SQLite prototype has been archived under `FIGMA/server/` and is no longer part of the runtime path.

## Database Architecture

### Key Features
- **No Delete Operations**: All tables use soft deletes via `is_active` flag
- **Audit Trail**: Complete audit logging for all CREATE and UPDATE operations
- **Slowly Changing Dimensions**: Configuration tables (Payor, State, LOB, Regulatory Body) track changes over time with start_date and end_date
- **Foreign Key Constraints**: Enforced data integrity across related tables
- **Timestamps**: Automatic created_at and updated_at tracking

## Database Schema
The legacy, unprefixed schema examples that previously appeared in this document were prototype-era notes and are not the correct deployment target for the current Python backend.

For Databricks deployment, every application-owned table must use the `RRLMS_` prefix.

The application runtime should not create or alter these tables in Databricks. Create them manually before startup and keep the production app process read-only during startup.

Example:

- Correct: `main.rrlms.RRLMS_USERS`
- Incorrect: `main.rrlms.users`

This prefix rule is already enforced by the backend schema code and generated DDL. The documentation here now matches that source of truth.

### Schema Source Of Truth

- Runtime bootstrap schema: `backend/app/sql/bootstrap.py`
- Canonical table constants: `backend/app/sql/table_names.py`
- Generated Databricks DDL: `backend/app/sql/ddl/create_all_tables.sql`
- DDL refresh script: `python scripts/generate_schema_sql.py --catalog <catalog> --schema <schema>`

If you are provisioning Databricks directly, use `backend/app/sql/ddl/create_all_tables.sql` instead of recreating table statements from this markdown.

### Current Application-Owned Tables

#### Identity And Access

- `RRLMS_USERS`
- `RRLMS_ROLE_SCOPES`
- `RRLMS_ROLE_ASSIGNMENTS`
- `RRLMS_ACCESS_REQUESTS`
- `RRLMS_USER_AGREEMENTS`
- `RRLMS_USER_AGREEMENT_ACCEPTANCE`

#### Configuration And Notifications

- `RRLMS_CONFIG_VALUES`
- `RRLMS_SLA_PROFILES`
- `RRLMS_HOLIDAYS`
- `RRLMS_NOTIFICATION_RULES`
- `RRLMS_NOTIFICATION_EVENTS`
- `RRLMS_EMAIL_TEMPLATES`

#### Report Catalog

- `RRLMS_REPORT_DEFINITIONS`
- `RRLMS_REPORT_LAYOUT_TEMPLATES`
- `RRLMS_REPORT_SQL_QUERIES`
- `RRLMS_REPORT_STORAGE_LINKS`
- `RRLMS_REPORT_NOTES`
- `RRLMS_REPORT_COMMENTS`

#### Submission Operations

- `RRLMS_SUBMISSION_INSTANCES`
- `RRLMS_SUBMISSION_TASKS`
- `RRLMS_SUBMISSION_ARTIFACTS`
- `RRLMS_SUBMISSION_APPROVALS`
- `RRLMS_SUBMISSION_ACTIONS`
- `RRLMS_SUBMISSION_COMMENTS`
- `RRLMS_SUBMISSION_ACTIVITY`

#### Audit And Exports

- `RRLMS_AUDIT_LOG`
- `RRLMS_EXPORT_JOBS`
- `RRLMS_EXPORT_ARTIFACTS`

### Databricks Creation Path

Use the checked-in generated DDL when creating the schema in Databricks:

```sql
CREATE SCHEMA IF NOT EXISTS main.rrlms;

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_USERS (...);
CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_REPORT_DEFINITIONS (...);
CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_SUBMISSION_INSTANCES (...);
```

The full statement set lives in `backend/app/sql/ddl/create_all_tables.sql` and is generated from `backend/app/sql/bootstrap.py`.

Once those statements have been applied, the Databricks app runtime should use read, insert, and update operations against the provisioned schema rather than attempting schema creation on startup.

For local development and E2E bootstrap only, run `python scripts/bootstrap_runtime.py` before starting the backend when you want explicit schema setup plus optional development seed data.

## API Endpoints

### Health Check
- `GET /api/health` - Check API status

### Report Catalog
- `GET /api/catalog` - Get all active catalog entries
- `GET /api/catalog/:id` - Get single catalog entry
- `POST /api/catalog` - Create new catalog entry
- `PUT /api/catalog/:id` - Update catalog entry
- `PUT /api/catalog/:id/deactivate` - Soft delete catalog entry

### Submissions
- `GET /api/submissions` - Get all submissions (supports filtering via query params: payor, state, lob, status, regulatoryBody)
- `GET /api/submissions/:id` - Get single submission
- `POST /api/submissions` - Create new submission
- `PUT /api/submissions/:id` - Update submission
- `PUT /api/submissions/:id/deactivate` - Soft delete submission
- `GET /api/submissions/stats/overview` - Get submission statistics

### Workflows
- `GET /api/workflows/submission/:submissionId` - Get workflows for a submission
- `GET /api/workflows/:id` - Get single workflow
- `POST /api/workflows` - Create new workflow
- `PUT /api/workflows/:id` - Update workflow
- `PUT /api/workflows/:id/deactivate` - Soft delete workflow

### Tasks
- `GET /api/tasks/workflow/:workflowId` - Get tasks for a workflow
- `GET /api/tasks/user/:userId` - Get tasks assigned to a user
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `PUT /api/tasks/:id/deactivate` - Soft delete task

### Configuration
- `GET /api/config/payors` - Get all active payors
- `POST /api/config/payors` - Create new payor
- `PUT /api/config/payors/:id` - Update payor
- `GET /api/config/states` - Get all active states
- `POST /api/config/states` - Create new state
- `PUT /api/config/states/:id` - Update state
- `GET /api/config/lobs` - Get all active LOBs
- `POST /api/config/lobs` - Create new LOB
- `PUT /api/config/lobs/:id` - Update LOB
- `GET /api/config/regulatory-bodies` - Get all active regulatory bodies
- `POST /api/config/regulatory-bodies` - Create new regulatory body
- `PUT /api/config/regulatory-bodies/:id` - Update regulatory body
- `GET /api/config/sla-profiles` - Get all active SLA profiles
- `POST /api/config/sla-profiles` - Create new SLA profile
- `PUT /api/config/sla-profiles/:id` - Update SLA profile
- `GET /api/config/holidays` - Get all active holidays
- `POST /api/config/holidays` - Create new holiday
- `PUT /api/config/holidays/:id` - Update holiday
- `GET /api/config/notification-rules` - Get all active notification rules
- `POST /api/config/notification-rules` - Create new notification rule
- `PUT /api/config/notification-rules/:id` - Update notification rule

### Audit Log
- `GET /api/audit` - Get audit logs (supports filtering via query params: user_id, action, entity_type, start_date, end_date, limit, offset)
- `GET /api/audit/stats` - Get audit log statistics

## Running the Server

```bash
# Install frontend and backend dependencies
npm install
pip install -r requirements.txt

# Start the Python API server
python -m backend.app.main

# The server will run on http://localhost:3001
```

## Migration to Databricks SQL

To migrate from SQLite to Databricks SQL/Delta Lake:

1. **Export Schema**: Use the active bootstrap and query definitions under `backend/app/sql/`; use `FIGMA/server/database/schema.js` only as archived prototype reference if historical comparison is needed
2. **Generate Or Refresh Prefixed DDL**: Run `python scripts/generate_schema_sql.py --catalog <catalog> --schema <schema>` if you need a deployment-specific DDL artifact
3. **Create Databricks Tables**: Apply `backend/app/sql/ddl/create_all_tables.sql` so all application-owned tables are created with the required `RRLMS_` prefix
4. **Update Connection**: Modify database connection to use Databricks SQL connector
5. **Test Queries**: Verify all CRUD operations work with new connection
6. **Migrate Data**: Export data from SQLite and load into Delta tables
7. **Update app.yaml**: Change database configuration

### Benefits of Databricks SQL
- **Scalability**: Handle concurrent users and large data volumes
- **Performance**: Optimized query execution with Delta Lake
- **Analytics**: Advanced analytics and reporting capabilities
- **Integration**: Seamless integration with Databricks workflows
- **Governance**: Unity Catalog for data governance and lineage

## Compliance Notes

### Data Retention
- Audit logs retained for 7 years (2555 days) for regulatory compliance
- All operations logged with user, timestamp, and change details
- No hard deletes - all deletions are soft deletes (is_active = 0)

### Audit Trail
Every CREATE and UPDATE operation creates an audit log entry containing:
- User ID who performed the action
- Action type (CREATE, UPDATE, DEACTIVATE)
- Entity type and ID
- Complete change payload (JSON)
- Timestamp

### Slowly Changing Dimensions
Configuration tables track changes over time:
- New values get start_date when created
- Old values get end_date when superseded
- Historical data preserved for compliance reporting
