export type JsonRecord = Record<string, unknown>;

export type Frequency = 'Monthly' | 'Quarterly' | 'Annually' | 'Ad-Hoc';
export type SlaStatus = 'NORMAL' | 'AT_RISK' | 'OVERDUE' | 'COMPLETED' | 'REJECTED';

export type ApprovalPathStep = {
  step_order: number;
  step_name: string;
  approver_role: string;
  approver_name: string;
  is_required: boolean;
  approver_email: string;
  send_email: boolean;
  email_template_id: string;
  email_sent_at: string | null;
  approval_link: string | null;
};

export type LayoutColumn = {
  id: string;
  column_name: string;
  custom_header: string;
  data_type: string;
  is_required: boolean;
  max_length: string;
  description: string;
  validation_rules: string;
};

export type LayoutSection = {
  id: string;
  section_type: string;
  section_name: string;
  columns: LayoutColumn[];
  chart_type?: string;
  aggregation_type?: string;
};

export type LayoutTemplateRecord = {
  id: string;
  template_name: string;
  version: string;
  delimiter: string;
  include_headers: boolean;
  custom_header_row: string;
  include_footers: boolean;
  footer_content: string;
  filename_pattern: string;
  sections: LayoutSection[];
  effective_date: string | null;
  expiration_date: string | null;
  created_at: string;
  created_by: string;
  is_active: boolean;
};

export type SqlQueryRecord = {
  id: string;
  query_text: string;
  version: string;
  change_description: string;
  created_at: string;
  created_by: string;
  is_active: boolean;
};

export type WorkflowStepRecord = {
  step_order: number;
  step_type: 'APPROVAL' | 'TASK' | 'AUTO_ACTION';
  step_name: string;
  assignee_role: string;
  assignee_name: string;
  assignee_email: string;
  is_required: boolean;
  sla_days: number;
  task_description: string;
  send_email: boolean;
  email_template_id: string;
  depends_on_step: number | null;
  auto_complete: boolean;
};

export type WorkflowTimeline = {
  analyst_start_days: number;
  manager_review_days: number;
  compliance_review_days: number;
  final_approval_days: number;
  buffer_days: number;
};

export type StorageLinkRecord = {
  id: string;
  link_type: string;
  link_url: string;
  link_name: string;
  description: string;
  created_at: string;
  is_active: boolean;
};

export type ReportNote = {
  id: string;
  content: string;
  author: string;
  created_at: string;
  is_pinned: boolean;
};

export type ReportComment = {
  id: string;
  content: string;
  author: string;
  author_role: string;
  created_at: string;
  tab_context: string;
};

export type EmailTemplateRecord = {
  id?: string;
  name?: string;
  subject: string;
  logo_url?: string;
  brand_color?: string;
  blocks_json: JsonRecord[];
};

export type UserSummary = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type AdminDropdownValue = {
  id: string;
  value: string;
  startDate: string;
  endDate: string | null;
  createdBy: string;
  createdAt: string;
};

export type HolidayCalendarRecord = {
  code: string;
  marketState: string;
  name: string;
  dates: number;
  holidayDates: string[];
};

export type RoleScopeRecord = {
  id: string;
  principal: string;
  role: string;
  lob: string;
  state: string;
  submissionState: string;
};

export type NotificationRuleRecord = {
  id: string;
  code: string;
  trigger: string;
  channel: string;
  recipients: string;
};

export type NotificationEventRecord = {
  id: string;
  trigger: string;
  channel: string;
  recipients: string;
  status: string;
  attempts: number;
  relatedEntity: string;
  createdAt: string;
  sentAt: string | null;
  errorMessage: string;
};

export type AdminExportJobRecord = {
  id: string;
  requestedAt: string;
  type: string;
  format: string;
  status: string;
  runs: number;
  requestedBy: string;
  downloadUrl: string;
};

export type SlaProfileRecord = {
  id: string;
  code: string;
  name: string;
  description: string;
  active: boolean;
  reviewDays: number;
  submissionDays: number;
};

export type DirectoryUserRecord = {
  id: string;
  displayName: string;
  email: string;
  userName: string;
  groups: string[];
};

export type DirectoryGroupRecord = {
  id: string;
  displayName: string;
};

export type RoleAssignmentRecord = {
  id: string;
  assignmentType: string;
  principalIdentifier: string;
  roleName: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  reason: string;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
};

export type AccessRequestRecord = {
  id: string;
  requesterEmail: string;
  requesterName: string;
  requestedRole: string | null;
  businessJustification: string;
  managerEmail: string | null;
  requestStatus: string;
  submittedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewerComments: string;
  approvedRole: string | null;
};

export type UserAgreementRecord = {
  id: string;
  agreementType: string;
  title: string;
  content: string;
  version: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  requiresAcceptance: boolean;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
};

export type UserAgreementStatusRecord = UserAgreementRecord & {
  acceptedAt: string | null;
  acceptedVersion: string | null;
  isCurrentVersionAccepted: boolean;
  isPendingAcceptance: boolean;
};

export type CurrentAccessData = {
  actor: {
    actorName: string;
    actorEmail: string;
    actorRole: string;
    authMode: string;
    hasAccess: boolean;
    directoryGroups: string[];
  };
  pendingAgreements: UserAgreementRecord[];
  accessRequests: AccessRequestRecord[];
};

export type AdminConfigData = {
  users: UserSummary[];
  dropdowns: Record<string, AdminDropdownValue[]>;
  holidayCalendars: HolidayCalendarRecord[];
  roleScopes: RoleScopeRecord[];
  roleAssignments: RoleAssignmentRecord[];
  accessRequests: AccessRequestRecord[];
  userAgreements: UserAgreementRecord[];
  directoryUsers: DirectoryUserRecord[];
  directoryGroups: DirectoryGroupRecord[];
  notificationRules: NotificationRuleRecord[];
  notificationEvents: NotificationEventRecord[];
  exportJobs: AdminExportJobRecord[];
  slaProfiles: SlaProfileRecord[];
  availableRoles: string[];
  availableNotificationTriggers: string[];
  availableNotificationChannels: string[];
};

export type EmailTemplateSummary = {
  id: string;
  name: string;
  subject: string;
  logoUrl: string;
  brandColor: string;
  blocks: JsonRecord[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
};

export type CatalogReport = {
  id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  regulatory_body: string;
  frequency: Frequency;
  due_day: number | null;
  sla_profile_id: string | null;
  description: string;
  queries: string;
  report_formats: string[];
  submission_channel: string;
  layout_version: string;
  approval_path: ApprovalPathStep[];
  is_active: number;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deactivated_at: string | null;
  deactivated_by: string | null;
};

export type CatalogEditorData = CatalogReport & {
  selected_layout_template_id: string;
  workflow_steps: WorkflowStepRecord[];
  workflow_timeline: WorkflowTimeline;
  layout_templates: LayoutTemplateRecord[];
  sql_queries: SqlQueryRecord[];
  storage_links: StorageLinkRecord[];
  notes: ReportNote[];
  comments: ReportComment[];
  email_template: EmailTemplateRecord | null;
};

export type SubmissionListItem = {
  id: string;
  submission_id: string;
  report_id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  regulatory_body: string;
  frequency: string;
  period_start: string;
  period_end: string;
  workflow_state: string;
  internal_data_ready: string;
  idd: string;
  due_to_plan: string;
  due_to_state: string;
  submitted_date: string | null;
  assigned_analyst: string;
  risk_level: string;
  days_until_due: number;
  report_format: string;
  layout_version: string;
  status: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  is_active: number;
  current_owner_name: string;
  current_owner_role: string;
  current_step_name: string;
  submission_sla_status: SlaStatus;
  approval_sla_status: SlaStatus;
  task_sla_status: SlaStatus;
  next_due_at: string | null;
  alert_count: number;
  open_task_count: number;
  pending_approval_count: number;
  lifecycle_flagged: boolean;
  lifecycle_flag_reason: string;
};

export type SubmissionTask = {
  id: string;
  submission_id: string;
  task_name: string;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  assignee: string;
  due_date: string;
  created_at: string;
  completed_at: string | null;
  description: string;
  sla_status: SlaStatus;
};

export type SubmissionArtifact = {
  id: string;
  submission_id: string;
  artifact_name: string;
  artifact_url: string;
  artifact_type: string;
  version: string;
  uploaded_by: string;
  uploaded_at: string;
  file_size: string;
  status: string;
};

export type SubmissionApprovalStep = {
  id: string;
  submission_id: string;
  step_order: number;
  step_name: string;
  approver_name: string;
  approver_role: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approved_at: string | null;
  comments: string;
  due_date: string | null;
  sla_status: SlaStatus;
  is_current_step: boolean;
};

export type SubmissionComment = {
  id: string;
  submission_id: string;
  author: string;
  author_role: string;
  content: string;
  created_at: string;
};

export type SubmissionActivity = {
  id: string;
  submission_id: string;
  action: string;
  actor: string;
  timestamp: string;
  details: string;
};

export type SubmissionActionRecord = {
  id: string;
  submission_id: string;
  action_type: string;
  reason: string;
  effective_date: string | null;
  comments: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
  created_by: string;
};

export type SubmissionDetailData = {
  submission: SubmissionListItem;
  tasks: SubmissionTask[];
  artifacts: SubmissionArtifact[];
  approval_steps: SubmissionApprovalStep[];
  comments: SubmissionComment[];
  activity_log: SubmissionActivity[];
  actions: SubmissionActionRecord[];
};

export type PendingApprovalItem = {
  id: string;
  submission_record_id: string;
  submission_id: string;
  report_id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  workflow_state: string;
  step_order: number;
  step_name: string;
  approver_name: string;
  approver_role: string;
  approval_status: string;
  due_date: string | null;
  sla_status: SlaStatus;
  submission_due_to_state: string;
  submission_sla_status: SlaStatus;
  task_sla_status: SlaStatus;
  next_due_at: string | null;
  alert_count: number;
};

export type DashboardMetricSet = {
  my_pending_approvals: number;
  overdue_approvals: number;
  overdue_tasks: number;
  overdue_submissions: number;
  upcoming_deadlines: number;
};

export type DashboardStateRow = {
  state: string;
  count: number;
};

export type DashboardTaskBacklogRow = {
  state: string;
  open_tasks: number;
};

export type DashboardDeadlineItem = {
  id: string;
  submission_id: string;
  report_name: string;
  current_step_name: string;
  current_owner_name: string;
  next_due_at: string | null;
  submission_sla_status: SlaStatus;
  approval_sla_status: SlaStatus;
  task_sla_status: SlaStatus;
};

export type DashboardData = {
  auth: {
    actor_name: string;
    actor_role: string;
    actor_email: string;
    auth_mode: string;
  };
  metrics: DashboardMetricSet;
  workload_by_state: DashboardStateRow[];
  task_backlog_by_state: DashboardTaskBacklogRow[];
  pending_approvals: PendingApprovalItem[];
  upcoming_deadlines: DashboardDeadlineItem[];
};

function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): JsonRecord | undefined {
  return isJsonRecord(value) ? value : undefined;
}

function asRecordArray(value: unknown): JsonRecord[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(isJsonRecord);
}

function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return fallback;
}

function asSlaStatus(value: unknown, fallback: SlaStatus = 'NORMAL'): SlaStatus {
  const normalized = asString(value, fallback).toUpperCase();

  if (
    normalized === 'NORMAL' ||
    normalized === 'AT_RISK' ||
    normalized === 'OVERDUE' ||
    normalized === 'COMPLETED' ||
    normalized === 'REJECTED'
  ) {
    return normalized;
  }

  return fallback;
}

function asNullableString(value: unknown): string | null {
  const next = asString(value);
  return next ? next : null;
}

function asBoolean(value: unknown): boolean {
  return value === true || value === 1 || value === '1';
}

function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function asNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => asString(item).trim())
    .filter((item) => item.length > 0);
}

export function mapApprovalPathStep(value: unknown): ApprovalPathStep {
  const record = asRecord(value) ?? {};

  return {
    step_order: asNumber(record.step_order, 1),
    step_name: asString(record.step_name, 'Approval'),
    approver_role: asString(record.approver_role, ''),
    approver_name: asString(record.approver_name, ''),
    is_required: asBoolean(record.is_required),
    approver_email: asString(record.approver_email, ''),
    send_email: asBoolean(record.send_email),
    email_template_id: asString(record.email_template_id, 'TMPL-DEFAULT'),
    email_sent_at: asNullableString(record.email_sent_at),
    approval_link: asNullableString(record.approval_link),
  };
}

function mapLayoutColumn(value: unknown): LayoutColumn {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    column_name: asString(record.column_name),
    custom_header: asString(record.custom_header),
    data_type: asString(record.data_type, 'TEXT'),
    is_required: asBoolean(record.is_required),
    max_length: asString(record.max_length),
    description: asString(record.description),
    validation_rules: asString(record.validation_rules),
  };
}

function mapLayoutSection(value: unknown): LayoutSection {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    section_type: asString(record.section_type, 'TABLE'),
    section_name: asString(record.section_name),
    columns: asRecordArray(record.columns).map(mapLayoutColumn),
    chart_type: asNullableString(record.chart_type) ?? undefined,
    aggregation_type: asNullableString(record.aggregation_type) ?? undefined,
  };
}

export function mapLayoutTemplateRecord(value: unknown): LayoutTemplateRecord {
  const record = asRecord(value) ?? {};
  const sections = record.sections ?? record.sections_json;

  return {
    id: asString(record.id),
    template_name: asString(record.template_name, 'Layout Template'),
    version: asString(record.version, 'v1.0.0'),
    delimiter: asString(record.delimiter, ','),
    include_headers: asBoolean(record.include_headers),
    custom_header_row: asString(record.custom_header_row),
    include_footers: asBoolean(record.include_footers),
    footer_content: asString(record.footer_content),
    filename_pattern: asString(record.filename_pattern),
    sections: asRecordArray(sections).map(mapLayoutSection),
    effective_date: asNullableString(record.effective_date),
    expiration_date: asNullableString(record.expiration_date),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    is_active: asBoolean(record.is_active),
  };
}

export function mapSqlQueryRecord(value: unknown): SqlQueryRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    query_text: asString(record.query_text),
    version: asString(record.version, 'v1.0.0'),
    change_description: asString(record.change_description),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    is_active: asBoolean(record.is_active),
  };
}

function mapWorkflowStepRecord(value: unknown): WorkflowStepRecord {
  const record = asRecord(value) ?? {};

  return {
    step_order: asNumber(record.step_order),
    step_type: asString(record.step_type, 'TASK') as WorkflowStepRecord['step_type'],
    step_name: asString(record.step_name),
    assignee_role: asString(record.assignee_role),
    assignee_name: asString(record.assignee_name),
    assignee_email: asString(record.assignee_email),
    is_required: asBoolean(record.is_required),
    sla_days: asNumber(record.sla_days, 1),
    task_description: asString(record.task_description),
    send_email: asBoolean(record.send_email),
    email_template_id: asString(record.email_template_id, 'TMPL-DEFAULT'),
    depends_on_step: asNullableNumber(record.depends_on_step),
    auto_complete: asBoolean(record.auto_complete),
  };
}

function mapStorageLinkRecord(value: unknown): StorageLinkRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    link_type: asString(record.link_type, 'SHAREPOINT'),
    link_url: asString(record.link_url),
    link_name: asString(record.link_name),
    description: asString(record.description),
    created_at: asString(record.created_at),
    is_active: record.is_active === undefined ? true : asBoolean(record.is_active),
  };
}

function mapReportNote(value: unknown): ReportNote {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    content: asString(record.content),
    author: asString(record.author),
    created_at: asString(record.created_at),
    is_pinned: asBoolean(record.is_pinned),
  };
}

function mapReportComment(value: unknown): ReportComment {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    content: asString(record.content),
    author: asString(record.author),
    author_role: asString(record.author_role),
    created_at: asString(record.created_at),
    tab_context: asString(record.tab_context, 'basic'),
  };
}

function mapEmailTemplateRecord(value: unknown): EmailTemplateRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asNullableString(record.id) ?? undefined,
    name: asNullableString(record.name) ?? undefined,
    subject: asString(record.subject, 'Approval Required'),
    logo_url: asNullableString(record.logo_url) ?? undefined,
    brand_color: asNullableString(record.brand_color) ?? undefined,
    blocks_json: asRecordArray(record.blocks_json),
  };
}

function mapUserSummary(value: unknown): UserSummary {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    name: asString(record.name),
    email: asString(record.email),
    role: asString(record.role),
  };
}

function mapAdminDropdownValue(value: unknown): AdminDropdownValue {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    value: asString(record.value),
    startDate: asString(record.startDate),
    endDate: asNullableString(record.endDate),
    createdBy: asString(record.createdBy),
    createdAt: asString(record.createdAt),
  };
}

function mapHolidayCalendarRecord(value: unknown): HolidayCalendarRecord {
  const record = asRecord(value) ?? {};

  return {
    code: asString(record.code),
    marketState: asString(record.marketState),
    name: asString(record.name),
    dates: asNumber(record.dates),
    holidayDates: asStringArray(record.holidayDates),
  };
}

function mapRoleScopeRecord(value: unknown): RoleScopeRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    principal: asString(record.principal),
    role: asString(record.role),
    lob: asString(record.lob, '-'),
    state: asString(record.state, '-'),
    submissionState: asString(record.submissionState, '-'),
  };
}

function mapNotificationRuleRecord(value: unknown): NotificationRuleRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    code: asString(record.code),
    trigger: asString(record.trigger),
    channel: asString(record.channel),
    recipients: asString(record.recipients),
  };
}

function mapNotificationEventRecord(value: unknown): NotificationEventRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    trigger: asString(record.trigger),
    channel: asString(record.channel),
    recipients: asString(record.recipients),
    status: asString(record.status),
    attempts: asNumber(record.attempts),
    relatedEntity: asString(record.relatedEntity),
    createdAt: asString(record.createdAt),
    sentAt: asNullableString(record.sentAt),
    errorMessage: asString(record.errorMessage),
  };
}

function mapAdminExportJobRecord(value: unknown): AdminExportJobRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    requestedAt: asString(record.requestedAt),
    type: asString(record.type),
    format: asString(record.format),
    status: asString(record.status),
    runs: asNumber(record.runs),
    requestedBy: asString(record.requestedBy),
    downloadUrl: asString(record.downloadUrl),
  };
}

function mapSlaProfileRecord(value: unknown): SlaProfileRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    code: asString(record.code),
    name: asString(record.name),
    description: asString(record.description),
    active: asBoolean(record.active),
    reviewDays: asNumber(record.reviewDays),
    submissionDays: asNumber(record.submissionDays),
  };
}

function mapDirectoryUserRecord(value: unknown): DirectoryUserRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    displayName: asString(record.displayName),
    email: asString(record.email),
    userName: asString(record.userName),
    groups: asStringArray(record.groups),
  };
}

function mapDirectoryGroupRecord(value: unknown): DirectoryGroupRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    displayName: asString(record.displayName),
  };
}

function mapRoleAssignmentRecord(value: unknown): RoleAssignmentRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    assignmentType: asString(record.assignmentType),
    principalIdentifier: asString(record.principalIdentifier),
    roleName: asString(record.roleName),
    effectiveFrom: asString(record.effectiveFrom),
    effectiveUntil: asNullableString(record.effectiveUntil),
    reason: asString(record.reason),
    createdBy: asString(record.createdBy),
    createdAt: asString(record.createdAt),
    isActive: asBoolean(record.isActive),
  };
}

function mapAccessRequestRecord(value: unknown): AccessRequestRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    requesterEmail: asString(record.requesterEmail),
    requesterName: asString(record.requesterName),
    requestedRole: asNullableString(record.requestedRole),
    businessJustification: asString(record.businessJustification),
    managerEmail: asNullableString(record.managerEmail),
    requestStatus: asString(record.requestStatus),
    submittedAt: asString(record.submittedAt),
    reviewedAt: asNullableString(record.reviewedAt),
    reviewedBy: asNullableString(record.reviewedBy),
    reviewerComments: asString(record.reviewerComments),
    approvedRole: asNullableString(record.approvedRole),
  };
}

function mapUserAgreementRecord(value: unknown): UserAgreementRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    agreementType: asString(record.agreementType),
    title: asString(record.title),
    content: asString(record.content),
    version: asString(record.version),
    effectiveFrom: asString(record.effectiveFrom),
    effectiveUntil: asNullableString(record.effectiveUntil),
    requiresAcceptance: asBoolean(record.requiresAcceptance),
    createdBy: asString(record.createdBy),
    createdAt: asString(record.createdAt),
    isActive: asBoolean(record.isActive),
  };
}

function mapUserAgreementStatusRecord(value: unknown): UserAgreementStatusRecord {
  const record = asRecord(value) ?? {};
  const agreement = mapUserAgreementRecord(record);

  return {
    ...agreement,
    acceptedAt: asNullableString(record.acceptedAt),
    acceptedVersion: asNullableString(record.acceptedVersion),
    isCurrentVersionAccepted: asBoolean(record.isCurrentVersionAccepted),
    isPendingAcceptance: asBoolean(record.isPendingAcceptance),
  };
}

export function mapAdminConfigData(value: unknown): AdminConfigData {
  const record = asRecord(value) ?? {};
  const dropdownsRecord = asRecord(record.dropdowns) ?? {};
  const dropdowns = Object.fromEntries(
    Object.entries(dropdownsRecord).map(([key, entries]) => [
      key,
      asRecordArray(entries).map(mapAdminDropdownValue),
    ]),
  ) as Record<string, AdminDropdownValue[]>;

  return {
    users: asRecordArray(record.users).map(mapUserSummary),
    dropdowns,
    holidayCalendars: asRecordArray(record.holidayCalendars).map(
      mapHolidayCalendarRecord,
    ),
    roleScopes: asRecordArray(record.roleScopes).map(mapRoleScopeRecord),
    roleAssignments: asRecordArray(record.roleAssignments).map(mapRoleAssignmentRecord),
    accessRequests: asRecordArray(record.accessRequests).map(mapAccessRequestRecord),
    userAgreements: asRecordArray(record.userAgreements).map(mapUserAgreementRecord),
    directoryUsers: asRecordArray(record.directoryUsers).map(mapDirectoryUserRecord),
    directoryGroups: asRecordArray(record.directoryGroups).map(mapDirectoryGroupRecord),
    notificationRules: asRecordArray(record.notificationRules).map(
      mapNotificationRuleRecord,
    ),
    notificationEvents: asRecordArray(record.notificationEvents).map(
      mapNotificationEventRecord,
    ),
    exportJobs: asRecordArray(record.exportJobs).map(mapAdminExportJobRecord),
    slaProfiles: asRecordArray(record.slaProfiles).map(mapSlaProfileRecord),
    availableRoles: asStringArray(record.availableRoles),
    availableNotificationTriggers: asStringArray(record.availableNotificationTriggers),
    availableNotificationChannels: asStringArray(record.availableNotificationChannels),
  };
}

export function mapCurrentAccessData(value: unknown): CurrentAccessData {
  const record = asRecord(value) ?? {};
  const actor = asRecord(record.actor) ?? {};

  return {
    actor: {
      actorName: asString(actor.actorName),
      actorEmail: asString(actor.actorEmail),
      actorRole: asString(actor.actorRole),
      authMode: asString(actor.authMode),
      hasAccess: asBoolean(actor.hasAccess),
      directoryGroups: asStringArray(actor.directoryGroups),
    },
    pendingAgreements: asRecordArray(record.pendingAgreements).map(mapUserAgreementRecord),
    accessRequests: asRecordArray(record.accessRequests).map(mapAccessRequestRecord),
  };
}

export function mapCurrentUserAgreements(value: unknown): UserAgreementStatusRecord[] {
  return asRecordArray(value).map(mapUserAgreementStatusRecord);
}

export function mapEmailTemplateSummary(value: unknown): EmailTemplateSummary {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    name: asString(record.name, 'Untitled Template'),
    subject: asString(record.subject),
    logoUrl: asString(record.logo_url),
    brandColor: asString(record.brand_color, '#2d8b5f'),
    blocks: asRecordArray(record.blocks_json),
    isDefault: asBoolean(record.is_default),
    createdAt: asString(record.created_at),
    updatedAt: asString(record.updated_at),
    createdBy: asString(record.created_by),
  };
}

export function mapWorkflowTimeline(value: unknown): WorkflowTimeline {
  const record = asRecord(value) ?? {};

  return {
    analyst_start_days: asNumber(record.analyst_start_days, 7),
    manager_review_days: asNumber(record.manager_review_days, 3),
    compliance_review_days: asNumber(record.compliance_review_days, 2),
    final_approval_days: asNumber(record.final_approval_days, 2),
    buffer_days: asNumber(record.buffer_days, 1),
  };
}

export function mapCatalogReport(value: unknown): CatalogReport {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    report_name: asString(record.report_name),
    payor: asString(record.payor),
    state: asString(record.state),
    lob: asString(record.lob),
    regulatory_body: asString(record.regulatory_body),
    frequency: asString(record.frequency, 'Monthly') as Frequency,
    due_day: asNullableNumber(record.due_day),
    sla_profile_id: asNullableString(record.sla_profile_id),
    description: asString(record.description),
    queries: asString(record.queries),
    report_formats: asStringArray(record.report_formats),
    submission_channel: asString(record.submission_channel),
    layout_version: asString(record.layout_version),
    approval_path: asRecordArray(record.approval_path).map(mapApprovalPathStep),
    is_active: asNumber(record.is_active, 1),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    updated_at: asString(record.updated_at),
    updated_by: asString(record.updated_by),
    deactivated_at: asNullableString(record.deactivated_at),
    deactivated_by: asNullableString(record.deactivated_by),
  };
}

export function mapCatalogEditorData(value: unknown): CatalogEditorData {
  const record = asRecord(value) ?? {};

  return {
    ...mapCatalogReport(record),
    selected_layout_template_id: asString(record.selected_layout_template_id),
    workflow_steps: asRecordArray(record.workflow_steps).map(mapWorkflowStepRecord),
    workflow_timeline: mapWorkflowTimeline(record.workflow_timeline),
    layout_templates: asRecordArray(record.layout_templates).map(mapLayoutTemplateRecord),
    sql_queries: asRecordArray(record.sql_queries).map(mapSqlQueryRecord),
    storage_links: asRecordArray(record.storage_links).map(mapStorageLinkRecord),
    notes: asRecordArray(record.notes).map(mapReportNote),
    comments: asRecordArray(record.comments).map(mapReportComment),
    email_template: record.email_template ? mapEmailTemplateRecord(record.email_template) : null,
  };
}

export function mapSubmissionListItem(value: unknown): SubmissionListItem {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    report_id: asString(record.report_id),
    report_name: asString(record.report_name),
    payor: asString(record.payor),
    state: asString(record.state),
    lob: asString(record.lob),
    regulatory_body: asString(record.regulatory_body),
    frequency: asString(record.frequency),
    period_start: asString(record.period_start),
    period_end: asString(record.period_end),
    workflow_state: asString(record.workflow_state),
    internal_data_ready: asString(record.internal_data_ready),
    idd: asString(record.idd),
    due_to_plan: asString(record.due_to_plan),
    due_to_state: asString(record.due_to_state),
    submitted_date: asNullableString(record.submitted_date),
    assigned_analyst: asString(record.assigned_analyst),
    risk_level: asString(record.risk_level),
    days_until_due: asNumber(record.days_until_due),
    report_format: asString(record.report_format),
    layout_version: asString(record.layout_version),
    status: asString(record.status),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    updated_at: asString(record.updated_at),
    is_active: asNumber(record.is_active, 1),
    current_owner_name: asString(record.current_owner_name),
    current_owner_role: asString(record.current_owner_role),
    current_step_name: asString(record.current_step_name),
    submission_sla_status: asSlaStatus(record.submission_sla_status, 'NORMAL'),
    approval_sla_status: asSlaStatus(record.approval_sla_status, 'NORMAL'),
    task_sla_status: asSlaStatus(record.task_sla_status, 'NORMAL'),
    next_due_at: asNullableString(record.next_due_at),
    alert_count: asNumber(record.alert_count),
    open_task_count: asNumber(record.open_task_count),
    pending_approval_count: asNumber(record.pending_approval_count),
    lifecycle_flagged: asBoolean(record.lifecycle_flagged),
    lifecycle_flag_reason: asString(record.lifecycle_flag_reason),
  };
}

function mapSubmissionTask(value: unknown): SubmissionTask {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    task_name: asString(record.task_name),
    status: asString(record.status, 'TODO') as SubmissionTask['status'],
    assignee: asString(record.assignee),
    due_date: asString(record.due_date),
    created_at: asString(record.created_at),
    completed_at: asNullableString(record.completed_at),
    description: asString(record.description),
    sla_status: asSlaStatus(record.sla_status, 'NORMAL'),
  };
}

function mapSubmissionArtifact(value: unknown): SubmissionArtifact {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    artifact_name: asString(record.artifact_name),
    artifact_url: asString(record.artifact_url),
    artifact_type: asString(record.artifact_type),
    version: asString(record.version),
    uploaded_by: asString(record.uploaded_by),
    uploaded_at: asString(record.uploaded_at),
    file_size: asString(record.file_size),
    status: asString(record.status),
  };
}

function mapSubmissionApprovalStep(value: unknown): SubmissionApprovalStep {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    step_order: asNumber(record.step_order, 1),
    step_name: asString(record.step_name, 'Approval'),
    approver_name: asString(record.approver_name),
    approver_role: asString(record.approver_role),
    status: asString(record.status, 'Pending') as SubmissionApprovalStep['status'],
    approved_at: asNullableString(record.approved_at),
    comments: asString(record.comments),
    due_date: asNullableString(record.due_date),
    sla_status: asSlaStatus(record.sla_status, 'NORMAL'),
    is_current_step: asBoolean(record.is_current_step),
  };
}

function mapSubmissionComment(value: unknown): SubmissionComment {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    author: asString(record.author),
    author_role: asString(record.author_role),
    content: asString(record.content),
    created_at: asString(record.created_at),
  };
}

function mapSubmissionActivity(value: unknown): SubmissionActivity {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    action: asString(record.action),
    actor: asString(record.actor),
    timestamp: asString(record.timestamp),
    details: asString(record.details),
  };
}

function mapSubmissionActionRecord(value: unknown): SubmissionActionRecord {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    action_type: asString(record.action_type),
    reason: asString(record.reason),
    effective_date: asNullableString(record.effective_date),
    comments: asString(record.comments),
    metadata_json: (asRecord(record.metadata_json) ?? {}) as Record<string, unknown>,
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
  };
}

export function mapSubmissionDetailData(value: unknown): SubmissionDetailData {
  const record = asRecord(value) ?? {};

  return {
    submission: mapSubmissionListItem(record.submission),
    tasks: asRecordArray(record.tasks).map(mapSubmissionTask),
    artifacts: asRecordArray(record.artifacts).map(mapSubmissionArtifact),
    approval_steps: asRecordArray(record.approval_steps).map(mapSubmissionApprovalStep),
    comments: asRecordArray(record.comments).map(mapSubmissionComment),
    activity_log: asRecordArray(record.activity_log).map(mapSubmissionActivity),
    actions: asRecordArray(record.actions).map(mapSubmissionActionRecord),
  };
}

export function mapPendingApprovalItem(value: unknown): PendingApprovalItem {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    submission_record_id: asString(record.submission_record_id),
    submission_id: asString(record.submission_id),
    report_id: asString(record.report_id),
    report_name: asString(record.report_name),
    payor: asString(record.payor),
    state: asString(record.state),
    lob: asString(record.lob),
    workflow_state: asString(record.workflow_state),
    step_order: asNumber(record.step_order, 1),
    step_name: asString(record.step_name),
    approver_name: asString(record.approver_name),
    approver_role: asString(record.approver_role),
    approval_status: asString(record.approval_status),
    due_date: asNullableString(record.due_date),
    sla_status: asSlaStatus(record.sla_status, 'NORMAL'),
    submission_due_to_state: asString(record.submission_due_to_state),
    submission_sla_status: asSlaStatus(record.submission_sla_status, 'NORMAL'),
    task_sla_status: asSlaStatus(record.task_sla_status, 'NORMAL'),
    next_due_at: asNullableString(record.next_due_at),
    alert_count: asNumber(record.alert_count),
  };
}

function mapDashboardStateRow(value: unknown): DashboardStateRow {
  const record = asRecord(value) ?? {};

  return {
    state: asString(record.state),
    count: asNumber(record.count),
  };
}

function mapDashboardTaskBacklogRow(value: unknown): DashboardTaskBacklogRow {
  const record = asRecord(value) ?? {};

  return {
    state: asString(record.state),
    open_tasks: asNumber(record.open_tasks),
  };
}

function mapDashboardDeadlineItem(value: unknown): DashboardDeadlineItem {
  const record = asRecord(value) ?? {};

  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    report_name: asString(record.report_name),
    current_step_name: asString(record.current_step_name),
    current_owner_name: asString(record.current_owner_name),
    next_due_at: asNullableString(record.next_due_at),
    submission_sla_status: asSlaStatus(record.submission_sla_status, 'NORMAL'),
    approval_sla_status: asSlaStatus(record.approval_sla_status, 'NORMAL'),
    task_sla_status: asSlaStatus(record.task_sla_status, 'NORMAL'),
  };
}

export function mapDashboardData(value: unknown): DashboardData {
  const record = asRecord(value) ?? {};
  const auth = asRecord(record.auth) ?? {};
  const metrics = asRecord(record.metrics) ?? {};

  return {
    auth: {
      actor_name: asString(auth.actor_name),
      actor_role: asString(auth.actor_role),
      actor_email: asString(auth.actor_email),
      auth_mode: asString(auth.auth_mode),
    },
    metrics: {
      my_pending_approvals: asNumber(metrics.my_pending_approvals),
      overdue_approvals: asNumber(metrics.overdue_approvals),
      overdue_tasks: asNumber(metrics.overdue_tasks),
      overdue_submissions: asNumber(metrics.overdue_submissions),
      upcoming_deadlines: asNumber(metrics.upcoming_deadlines),
    },
    workload_by_state: asRecordArray(record.workload_by_state).map(mapDashboardStateRow),
    task_backlog_by_state: asRecordArray(record.task_backlog_by_state).map(
      mapDashboardTaskBacklogRow,
    ),
    pending_approvals: asRecordArray(record.pending_approvals).map(mapPendingApprovalItem),
    upcoming_deadlines: asRecordArray(record.upcoming_deadlines).map(
      mapDashboardDeadlineItem,
    ),
  };
}

export function displayWorkflowState(state: string): string {
  return state.replace(/_/g, ' ');
}

export function formatReportingPeriod(submission: Pick<SubmissionListItem, 'period_start' | 'period_end' | 'frequency'>): string {
  const start = new Date(`${submission.period_start}T00:00:00`);

  if (!Number.isNaN(start.getTime())) {
    if (submission.frequency === 'Monthly') {
      return start.toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
      });
    }

    if (submission.frequency === 'Quarterly') {
      const quarter = Math.floor(start.getMonth() / 3) + 1;
      return `Q${quarter} ${start.getFullYear()}`;
    }

    if (submission.frequency === 'Annually') {
      return String(start.getFullYear());
    }
  }

  if (submission.period_start && submission.period_end) {
    return `${submission.period_start} to ${submission.period_end}`;
  }

  return submission.period_start || submission.period_end || '';
}
