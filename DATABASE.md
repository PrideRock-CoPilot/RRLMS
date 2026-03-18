# RRLMS Database Documentation

## Overview
The RRLMS (Regulatory Reporting Lifecycle Management System) uses SQLite as a lightweight database solution that can be easily migrated to Databricks SQL or Delta Lake for production use.

## Database Architecture

### Key Features
- **No Delete Operations**: All tables use soft deletes via `is_active` flag
- **Audit Trail**: Complete audit logging for all CREATE and UPDATE operations
- **Slowly Changing Dimensions**: Configuration tables (Payor, State, LOB, Regulatory Body) track changes over time with start_date and end_date
- **Foreign Key Constraints**: Enforced data integrity across related tables
- **Timestamps**: Automatic created_at and updated_at tracking

## Database Schema

### Core Tables

#### users
Stores system users with role-based access control.
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK(role IN ('ADMIN', 'MANAGER', 'ANALYST', 'REVIEWER')),
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

### Configuration Tables (Slowly Changing Dimensions)

#### payors
```sql
CREATE TABLE payors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

#### states
```sql
CREATE TABLE states (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

#### lobs
```sql
CREATE TABLE lobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

#### regulatory_bodies
```sql
CREATE TABLE regulatory_bodies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

#### sla_profiles
```sql
CREATE TABLE sla_profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  review_days INTEGER NOT NULL,
  submission_days INTEGER NOT NULL,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

#### holidays
```sql
CREATE TABLE holidays (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  date TEXT NOT NULL,
  is_recurring INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

#### notification_rules
```sql
CREATE TABLE notification_rules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  recipients TEXT NOT NULL,
  enabled INTEGER DEFAULT 1,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

### Operational Tables

#### report_catalog
```sql
CREATE TABLE report_catalog (
  id TEXT PRIMARY KEY,
  report_name TEXT NOT NULL,
  payor TEXT NOT NULL,
  state TEXT NOT NULL,
  lob TEXT NOT NULL,
  regulatory_body TEXT NOT NULL,
  frequency TEXT NOT NULL CHECK(frequency IN ('Monthly', 'Quarterly', 'Annually', 'Ad-Hoc')),
  due_day INTEGER,
  sla_profile_id TEXT,
  description TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sla_profile_id) REFERENCES sla_profiles(id)
)
```

#### submission_queue
```sql
CREATE TABLE submission_queue (
  id TEXT PRIMARY KEY,
  catalog_id TEXT NOT NULL,
  period TEXT NOT NULL,
  due_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Upcoming Due', 'Overdue', 'Open', 'Completed')),
  assigned_to TEXT,
  priority TEXT CHECK(priority IN ('Low', 'Medium', 'High', 'Critical')),
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (catalog_id) REFERENCES report_catalog(id),
  FOREIGN KEY (assigned_to) REFERENCES users(id)
)
```

#### workflows
```sql
CREATE TABLE workflows (
  id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL,
  workflow_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Not Started', 'In Progress', 'Completed', 'Blocked')),
  started_at TEXT,
  completed_at TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submission_id) REFERENCES submission_queue(id)
)
```

#### tasks
```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  workflow_id TEXT NOT NULL,
  task_name TEXT NOT NULL,
  assigned_to TEXT,
  due_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Open', 'In Progress', 'Completed', 'Blocked')),
  priority TEXT CHECK(priority IN ('Low', 'Medium', 'High', 'Critical')),
  description TEXT,
  completed_at TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id),
  FOREIGN KEY (assigned_to) REFERENCES users(id)
)
```

#### artifacts
```sql
CREATE TABLE artifacts (
  id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL,
  artifact_name TEXT NOT NULL,
  artifact_type TEXT NOT NULL,
  version TEXT NOT NULL,
  uploaded_by TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submission_id) REFERENCES submission_queue(id),
  FOREIGN KEY (uploaded_by) REFERENCES users(id)
)
```

#### reviews
```sql
CREATE TABLE reviews (
  id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL,
  reviewer_id TEXT NOT NULL,
  review_type TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Pending', 'Approved', 'Rejected', 'Needs Revision')),
  comments TEXT,
  reviewed_at TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submission_id) REFERENCES submission_queue(id),
  FOREIGN KEY (reviewer_id) REFERENCES users(id)
)
```

#### audit_log
```sql
CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  changes TEXT,
  ip_address TEXT,
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
)
```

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
# Install dependencies
npm install

# Start the API server
npm run server

# The server will run on http://localhost:3001
```

## Migration to Databricks SQL

To migrate from SQLite to Databricks SQL/Delta Lake:

1. **Export Schema**: Use the schema definitions in `/server/database/schema.js`
2. **Create Delta Tables**: Convert SQLite schema to Delta Lake format
3. **Update Connection**: Modify database connection to use Databricks SQL connector
4. **Test Queries**: Verify all CRUD operations work with new connection
5. **Migrate Data**: Export data from SQLite and load into Delta tables
6. **Update app.yaml**: Change database configuration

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
