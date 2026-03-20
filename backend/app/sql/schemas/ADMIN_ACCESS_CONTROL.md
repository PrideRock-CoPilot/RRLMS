# RRLMS Admin and Access Control Schema

Breadcrumbs: backend > app > sql > schemas > ADMIN ACCESS CONTROL

## Purpose

Describe the ADMIN ACCESS CONTROL contract and maintenance guidance for this repository area.


## Overview

RRLMS implements a comprehensive role-based access control (RBAC) system with support for:
- Group-based role assignment (Entra ID groups → RRLMS roles)
- Individual user role overrides
- Access request workflow for unauthorized users
- Required user agreement acceptance on first login
- Full admin portal for managing all aspects of access control

## Table Schemas

### RRLMS_ROLE_SCOPES

Defines available roles and their permissions.

```sql
CREATE TABLE RRLMS_ROLE_SCOPES (
  id TEXT PRIMARY KEY,
  role_name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  description TEXT,
  scopes TEXT NOT NULL, -- JSON array of permission scopes
  priority INTEGER NOT NULL DEFAULT 0, -- Higher priority wins in conflicts
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL
)
```

**Default roles:**
- `ADMIN` (priority: 100) - Full system access, user management, configuration
- `MANAGER` (priority: 75) - Manage submissions, approve workflows, view analytics
- `ANALYST` (priority: 50) - Create/edit submissions, view reports
- `REVIEWER` (priority: 25) - View and comment on submissions
- `REQUESTER` (priority: 10) - Submit access requests only (default for new users)

**Scopes example:**
```json
{
  "reports": ["read", "write", "delete"],
  "submissions": ["read", "write", "approve"],
  "admin": ["users", "config", "audit"],
  "analytics": ["read"]
}
```

### RRLMS_ROLE_ASSIGNMENTS

Maps Databricks groups and individual users to RRLMS roles.

```sql
CREATE TABLE RRLMS_ROLE_ASSIGNMENTS (
  id TEXT PRIMARY KEY,
  assignment_type TEXT NOT NULL CHECK(assignment_type IN ('GROUP', 'USER')),
  principal_identifier TEXT NOT NULL, -- Group name or user email
  role_name TEXT NOT NULL,
  effective_from TEXT NOT NULL,
  effective_until TEXT, -- NULL for permanent
  reason TEXT, -- Why this assignment was made
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  FOREIGN KEY (role_name) REFERENCES RRLMS_ROLE_SCOPES(role_name)
)
```

**Indexes:**
```sql
CREATE INDEX idx_role_assignments_principal ON RRLMS_ROLE_ASSIGNMENTS(principal_identifier, is_active);
CREATE INDEX idx_role_assignments_type ON RRLMS_ROLE_ASSIGNMENTS(assignment_type, is_active);
CREATE INDEX idx_role_assignments_effective ON RRLMS_ROLE_ASSIGNMENTS(effective_from, effective_until);
```

**Examples:**
```sql
-- Group assignment: All members of RRLMS_Admins get ADMIN role
INSERT INTO RRLMS_ROLE_ASSIGNMENTS VALUES (
  'ra-001',
  'GROUP',
  'RRLMS_Admins',
  'ADMIN',
  '2026-01-01T00:00:00Z',
  NULL,
  'Initial admin group configuration',
  1,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP,
  'system',
  'system'
);

-- User override: Specific user gets temporary MANAGER role
INSERT INTO RRLMS_ROLE_ASSIGNMENTS VALUES (
  'ra-002',
  'USER',
  'jane.doe@example.com',
  'MANAGER',
  '2026-03-01T00:00:00Z',
  '2026-06-01T00:00:00Z',
  'Temporary project lead assignment',
  1,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP,
  'admin@example.com',
  'admin@example.com'
);
```

### RRLMS_ACCESS_REQUESTS

Tracks user requests for system access.

```sql
CREATE TABLE RRLMS_ACCESS_REQUESTS (
  id TEXT PRIMARY KEY,
  requester_email TEXT NOT NULL,
  requester_name TEXT NOT NULL, -- From SCIM at request time
  requested_role TEXT, -- Optional: user can request specific role
  business_justification TEXT NOT NULL,
  manager_email TEXT, -- Optional: requester's manager
  request_status TEXT NOT NULL CHECK(request_status IN ('PENDING', 'APPROVED', 'DENIED', 'CANCELLED')),
  submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TEXT,
  reviewed_by TEXT,
  reviewer_comments TEXT,
  approved_role TEXT, -- May differ from requested_role
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

**Indexes:**
```sql
CREATE INDEX idx_access_requests_requester ON RRLMS_ACCESS_REQUESTS(requester_email, request_status);
CREATE INDEX idx_access_requests_status ON RRLMS_ACCESS_REQUESTS(request_status, submitted_at);
```

**Workflow:**
1. User with no role sees "Access Denied" screen
2. User submits access request with justification
3. Admin reviews request in Admin Portal
4. Admin approves/denies and assigns role if approved
5. System creates ROLE_ASSIGNMENTS entry on approval
6. User is notified of decision via email

### RRLMS_USER_AGREEMENTS

Stores terms of service and user agreement documents.

```sql
CREATE TABLE RRLMS_USER_AGREEMENTS (
  id TEXT PRIMARY KEY,
  agreement_type TEXT NOT NULL CHECK(agreement_type IN ('TERMS_OF_SERVICE', 'PRIVACY_POLICY', 'ACCEPTABLE_USE', 'CUSTOM')),
  title TEXT NOT NULL,
  content TEXT NOT NULL, -- Markdown or HTML
  version TEXT NOT NULL,
  effective_from TEXT NOT NULL,
  effective_until TEXT, -- NULL for current
  requires_acceptance INTEGER DEFAULT 1,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL
)
```

**Indexes:**
```sql
CREATE INDEX idx_user_agreements_type ON RRLMS_USER_AGREEMENTS(agreement_type, is_active);
CREATE INDEX idx_user_agreements_effective ON RRLMS_USER_AGREEMENTS(effective_from, effective_until);
```

### RRLMS_USER_AGREEMENT_ACCEPTANCE

Tracks user acceptance of agreements.

```sql
CREATE TABLE RRLMS_USER_AGREEMENT_ACCEPTANCE (
  id TEXT PRIMARY KEY,
  user_email TEXT NOT NULL,
  agreement_id TEXT NOT NULL,
  agreement_version TEXT NOT NULL,
  accepted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ip_address TEXT,
  user_agent TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (agreement_id) REFERENCES RRLMS_USER_AGREEMENTS(id)
)
```

**Indexes:**
```sql
CREATE INDEX idx_agreement_acceptance_user ON RRLMS_USER_AGREEMENT_ACCEPTANCE(user_email, agreement_id);
CREATE INDEX idx_agreement_acceptance_agreement ON RRLMS_USER_AGREEMENT_ACCEPTANCE(agreement_id, accepted_at);
```

**First login flow:**
1. User authenticates via Entra ID
2. System checks for current USER_AGREEMENT records requiring acceptance
3. System checks USER_AGREEMENT_ACCEPTANCE for this user
4. If not accepted, show modal with agreement text
5. User must accept to proceed
6. Record acceptance with timestamp and metadata

## Role Resolution Algorithm

When a user authenticates, resolve their effective role using this priority order:

1. **Check active user-level assignments** (`assignment_type = 'USER'`)
   - Filter by `effective_from <= NOW() AND (effective_until IS NULL OR effective_until >= NOW())`
   - If found, use highest priority role

2. **Check group-level assignments** (`assignment_type = 'GROUP'`)
   - Query SCIM API for user's current groups
   - Find matching group assignments
   - Use highest priority role from all matching groups

3. **Default to REQUESTER role** if no assignments found
   - Allows user to submit access request
   - Blocks all other application features

**Pseudocode:**
```python
def resolve_user_role(user_email: str, user_groups: list[str]) -> str:
    now = datetime.utcnow().isoformat()
    
    # Step 1: Check direct user assignments
    user_assignment = query("""
        SELECT role_name, priority 
        FROM RRLMS_ROLE_ASSIGNMENTS ra
        JOIN RRLMS_ROLE_SCOPES rs ON ra.role_name = rs.role_name
        WHERE ra.assignment_type = 'USER'
          AND ra.principal_identifier = ?
          AND ra.effective_from <= ?
          AND (ra.effective_until IS NULL OR ra.effective_until >= ?)
          AND ra.is_active = 1
          AND rs.is_active = 1
        ORDER BY rs.priority DESC
        LIMIT 1
    """, [user_email, now, now])
    
    if user_assignment:
        return user_assignment.role_name
    
    # Step 2: Check group assignments
    group_roles = query("""
        SELECT ra.role_name, rs.priority
        FROM RRLMS_ROLE_ASSIGNMENTS ra
        JOIN RRLMS_ROLE_SCOPES rs ON ra.role_name = rs.role_name
        WHERE ra.assignment_type = 'GROUP'
          AND ra.principal_identifier IN (?)
          AND ra.effective_from <= ?
          AND (ra.effective_until IS NULL OR ra.effective_until >= ?)
          AND ra.is_active = 1
          AND rs.is_active = 1
        ORDER BY rs.priority DESC
        LIMIT 1
    """, [user_groups, now, now])
    
    if group_roles:
        return group_roles[0].role_name
    
    # Step 3: Default to requester
    return 'REQUESTER'
```

## Admin Portal Features

### User & Role Management
- View all users (pull from SCIM with display names)
- See current role assignments and effective dates
- Assign/revoke roles for individual users
- Create group-to-role mappings
- Set temporary role grants with expiration
- View role assignment history and audit trail

### Access Request Management
- View pending access requests
- Filter by status, date, requested role
- See requester profile and justification
- Approve/deny requests with comments
- Bulk actions for multiple requests
- Email notifications on decisions

### Role Definition Management
- Create custom roles beyond defaults
- Define permission scopes per role
- Set role priority for conflict resolution
- Activate/deactivate roles
- View role usage statistics

### User Agreement Management
- Create/edit terms of service, privacy policy, etc.
- Version control for agreements
- Set effective dates and expiration
- View acceptance statistics
- Export acceptance records for compliance
- Require re-acceptance after major updates

### Audit & Reporting
- All admin actions logged to RRLMS_AUDIT_LOG
- Role change history
- Access request metrics (approval rate, time to decision)
- Agreement acceptance rates
- User activity by role

## Frontend Components

### AccessDenied.tsx
Shows when user has no valid role assignment.

**Features:**
- Clear message: "You don't have access to RRLMS"
- "Request Access" button
- Form fields:
  - Business justification (required, textarea, 500 char max)
  - Requested role (optional dropdown)
  - Manager email (optional)
- Submit request → Creates RRLMS_ACCESS_REQUESTS record
- Confirmation message with request ID
- Email notification to admins

### UserAgreementModal.tsx
Shows on first login if agreements not accepted.

**Features:**
- Modal that cannot be dismissed without acceptance
- Full agreement text (scrollable)
- Version number and effective date
- "I Accept" button (requires scroll to bottom)
- Records acceptance in RRLMS_USER_AGREEMENT_ACCEPTANCE
- Captures IP and user agent for audit
- Shows all required agreements in sequence if multiple exist

### AdminRoleManagement.tsx
Admin portal page for role management.

**Features:**
- User search (by email or name via SCIM)
- Current role assignments table with:
  - User/group name
  - Role
  - Type (direct/group)
  - Effective dates
  - Assigned by
  - Actions (edit/revoke)
- "Assign Role" button → Modal with:
  - Assignment type (user/group)
  - Principal selector (user picker or group dropdown)
  - Role dropdown
  - Effective date range
  - Reason field
- Group mappings section
- Role assignment history

### AdminAccessRequests.tsx
Admin portal page for access requests.

**Features:**
- Requests table with filters
- Status badges (pending/approved/denied)
- Click row → Detail panel:
  - Requester info (from SCIM)
  - Justification
  - Request date
  - Approve/Deny buttons
  - Comments field
  - Role selector (can differ from requested)
- Bulk approve/deny with comments
- Email preview before sending decision

### AdminAgreements.tsx
Admin portal page for user agreements.

**Features:**
- Agreements list (all versions)
- Create/Edit agreement form:
  - Type selector
  - Title, content (rich text editor)
  - Version, effective dates
  - Requires acceptance checkbox
- Agreement preview
- Acceptance statistics tab:
  - Acceptance rate by version
  - Users who haven't accepted (if required)
  - Export acceptance records

## Implementation Checklist

### Backend
- [ ] Create table migration scripts for new tables
- [ ] Implement SCIM client for user/group lookup
- [ ] Build role resolution service
- [ ] Create access request API endpoints (submit, list, approve, deny)
- [ ] Create user agreement API endpoints (list required, record acceptance)
- [ ] Create admin role management endpoints (CRUD for assignments)
- [ ] Add middleware for role-based route protection
- [ ] Add middleware for user agreement check
- [ ] Audit logging for all admin actions
- [ ] Email notifications for access decisions

### Frontend
- [ ] Create AccessDenied component with request form
- [ ] Create UserAgreementModal component
- [ ] Create AdminRoleManagement page
- [ ] Create AdminAccessRequests page
- [ ] Create AdminAgreements page
- [ ] Update route guards to check role and agreement acceptance
- [ ] Add admin menu section in navigation
- [ ] Add role display in user profile/header
- [ ] Add "Request Access" link in navigation for REQUESTER role

### Testing
- [ ] Test role resolution with various group/user combinations
- [ ] Test access denied flow for new users
- [ ] Test user agreement modal (accept/reject)
- [ ] Test access request submission and approval
- [ ] Test temporary role expiration
- [ ] Test agreement version updates and re-acceptance
- [ ] Test admin portal permissions (only ADMIN can access)
- [ ] Test SCIM integration with Entra ID

### Documentation
- [ ] Update AZURE_DATABRICKS_ENVIRONMENT.md with role patterns
- [ ] Create admin user guide for role management
- [ ] Document default roles and scopes
- [ ] Create runbook for access request workflow
- [ ] Document user agreement compliance process
