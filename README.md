# RRLMS - Regulatory Reporting Lifecycle Management System

A comprehensive enterprise web application for managing the end-to-end lifecycle of regulatory report submissions across multi-state Medicaid and Exchange portfolios.

## Features

### Dashboard (FR-0)
- Real-time metrics for upcoming due, overdue, and open submissions
- Workload tracking by state
- Task backlog visibility
- Visual status indicators

### Report Catalog (FR-1)
- Create and manage report definitions
- Version control and history tracking
- Report metadata governance (owners, SMEs, approval requirements, SLA profiles)
- Configurable regulatory frameworks and filing basis

### Submission Queue (FR-2)
- Generate submission instances based on date ranges
- Automated due date calculation
- Queue filtering by state and status
- Risk indicators (OVERDUE, NORMAL)
- Direct navigation to submission details

### Submission Detail (FR-3 to FR-6)
- Complete submission lifecycle view
- Workflow state management
- Task tracking and assignment
- Artifact management (SharePoint links)
- Review decision history
- Lifecycle actions:
  - Record submission
  - Extension requests and approvals
  - Create resubmission
  - Record sanctions
  - Close submission

### Reports / Analytics (FR-7)
- Operational reporting (upcoming, overdue, total open)
- Compliance tracking (on-time, late, rejections, resubmissions, sanctions)
- Risk metrics (overdue submissions/tasks, failed decisions)
- Export capabilities (CSV, XLSX, PDF)
- Export job center for tracking exports

### Audit Log
- Comprehensive audit trail of all system actions
- Filterable by entity type and actor
- Immutable event history
- Export capabilities for compliance
- Tracks all state transitions, decisions, and modifications

### Admin Config
- Holiday calendar management
- Role scopes and permissions
- Notification rules configuration
- SLA profile management
- Ops actions (seed data, reset scenarios, archive jobs)

## Technology Stack

- **Frontend**: React with TypeScript
- **Routing**: React Router (Data Mode)
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Build Tool**: Vite

## Architecture

The application follows a clean separation of concerns:

- `/src/app/pages/` - Individual page components
- `/src/app/components/` - Reusable UI components
- `/src/app/routes.tsx` - Route configuration
- `/src/styles/` - Global styles and theme

## Design System

- **Primary Color**: Dark green (#1a4d3a to #2d6b4f gradient)
- **Accent Color**: Medium green (#2d8b5f)
- **Background**: Light mint (#e8f3ee)
- **Typography**: System fonts with clear hierarchy
- **Layout**: Fixed sidebar navigation with responsive content area

## Key Workflows

### Report Definition Lifecycle
1. Create report with required metadata
2. Version control maintains history
3. Retire (not delete) for historical integrity

### Submission Lifecycle
1. Generate submission instances via calendar
2. Auto-create tasks based on workflow state
3. Route through review stages (Regulatory → Business Owner → Plan Approval)
4. Record submission to state
5. Track extensions, resubmissions, sanctions
6. Close submission

### Approval Workflow States
- ANALYST_PRODUCTION
- REGULATORY_REVIEW
- BUSINESS_OWNER_REVIEW
- PLAN_APPROVAL (conditional)
- SUBMITTED_TO_STATE
- CLOSED

## Data Model Highlights

- **Immutable Audit Trail**: All actions are logged with timestamp, actor, and reason
- **Version Control**: Report definitions maintain full history
- **Configurable Workflows**: State transitions and task templates are configurable
- **Row-Level Security**: User access scoped by role, LOB, market/state
- **Business Day Logic**: Due date calculations respect holiday calendars

## Future Enhancements

Based on the implementation plan, future versions could include:

- Backend API integration (currently uses mock data)
- PostgreSQL database with row-level security
- SSO/OIDC authentication
- Automated email notifications
- Calendar event generation
- Real-time metrics and dashboards
- Advanced reporting with filters
- Workflow designer UI
- Mobile-responsive optimization

## Development Notes

This is a frontend prototype demonstrating the UI/UX for the RRLMS system. It uses mock data to simulate the full functionality described in the implementation plan. For production use, a backend API with PostgreSQL database would be required.

## Implementation Plan Reference

This application implements the screens and workflows defined in the RRLMS Implementation Plan, covering:
- FR-1: Report Master Data
- FR-2: Submission Scheduling
- FR-3: Workflow/Tasks
- FR-4: Review/Approval
- FR-5: Submission Tracking
- FR-6: Documents/Artifacts
- FR-7: Reporting/Analytics
- DA-1: Audit Log
- ADM-1: Admin Configuration
