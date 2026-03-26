/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form utils
 * Purpose: Provide shared value normalization and payload builders for report catalog editing flows.
 * Public contract: Exports pure helpers used by report catalog form state, loaders, and save handlers.
 */
import { format } from 'date-fns';

import type { JsonRecord } from '../../lib/rrlmsApi';
import { ROLE_OPTIONS as DEFAULT_ROLE_OPTIONS } from '../../lib/domain';
import type {
  AdminConfigData,
  CatalogEditorData,
} from '../../lib/rrlmsModels';

import type {
  Comment,
  EmailTemplate,
  FormData,
  LayoutTemplate,
  Note,
  SQLQuery,
  StorageLink,
  WorkflowStep,
  WorkflowTimeline,
} from './reportCatalogFormModels';
import { buildLayoutId } from './reportCatalogFormLayoutActions';

// Section: email and user defaults


export const DEFAULT_EMAIL_BODY = `Hello {{APPROVER_NAME}},

You have been assigned to review and approve the following regulatory submission:

Report: {{REPORT_NAME}}
Reporting Period: {{PERIOD}}
Payor/State: {{PAYOR}} - {{STATE}}
Due Date: {{DUE_DATE}}

Your approval is needed as part of the {{STEP_NAME}} stage.

Please click the link below to review and approve:
{{APPROVAL_LINK}}

If you have any questions or concerns, please contact the regulatory team.

Best regards,
Regulatory Reporting System`;

const DEFAULT_CURRENT_USER = {
  name: 'Databricks App',
  email: 'app@rrlms.local',
  role: DEFAULT_ROLE_OPTIONS[DEFAULT_ROLE_OPTIONS.length - 1],
};

// Section: shared formatting and normalization


export function formatRoleLabel(value: string) {
  if (value.includes(' ')) {
    return value;
  }

  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function normalizeFrequency(value: string): FormData['frequency'] {
  switch (value) {
    case 'Quarterly':
      return 'Quarterly';
    case 'Annual':
    case 'Annually':
      return 'Annually';
    case 'Ad Hoc':
    case 'Ad-Hoc':
      return 'Ad-Hoc';
    default:
      return 'Monthly';
  }
}

export function toDateOrNull(value: Date | string | null | undefined) {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return value;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toDateString(value: Date | null) {
  return value ? format(value, 'yyyy-MM-dd') : null;
}

export function getDropdownValues(
  configData: AdminConfigData | null,
  configType: string,
  fallback: string[],
) {
  const values = configData?.dropdowns[configType]
    ?.map((entry) => (configType === 'frequency' ? normalizeFrequency(entry.value) : entry.value))
    .filter((value, index, array) => value !== '' && array.indexOf(value) === index);

  return values && values.length > 0 ? values : fallback;
}

export function getPreferredCurrentUser(configData: AdminConfigData | null) {
  return (
    configData?.users.find((user) => user.role === 'MANAGER') ??
    configData?.users[0] ??
    DEFAULT_CURRENT_USER
  );
}

export function buildDefaultLayoutTemplate(author: string): LayoutTemplate {
  return {
    id: buildLayoutId('TMPL'),
    template_name: 'Default Layout',
    version: 'v1.0.0',
    delimiter: ',',
    include_headers: true,
    custom_header_row: '',
    include_footers: false,
    footer_content: '',
    filename_pattern: '{{REPORT_NAME}}_{{YYYY}}_{{MM}}.csv',
    sections: [],
    effective_date: new Date(),
    expiration_date: null,
    created_at: new Date().toISOString(),
    created_by: author,
    is_active: true,
  };
}

export function getEmailBody(template: CatalogEditorData['email_template']) {
  if (!template?.blocks_json?.length) {
    return DEFAULT_EMAIL_BODY;
  }

  const content = template.blocks_json
    .map((block) => (typeof block.content === 'string' ? block.content : ''))
    .filter(Boolean)
    .join('\n\n');

  return content || DEFAULT_EMAIL_BODY;
}

// Section: payload builders

function buildEmailTemplatePayload(template: EmailTemplate, reportName: string) {
  return {
    name: reportName ? `${reportName} Approval Template` : 'Approval Request Email',
    subject: template.subject,
    logoUrl: template.logo_url,
    brandColor: template.brand_color,
    blocks:
      template.blocks_json.length > 0
        ? template.blocks_json
        : [
            {
              id: 'block-1',
              type: 'text',
              content: template.body.trim() || DEFAULT_EMAIL_BODY,
              styles: {
                fontSize: '16px',
                padding: '0 0 16px 0',
              },
            },
          ],
  };
}

function toCatalogDueDay(value: string): number | null {
  if (value === '' || value === 'As Needed' || value === 'End of Quarter' || value === 'End of Year') {
    return null;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

export function buildCatalogEntryPayload({
  formData,
  workflowSteps,
  layoutTemplates,
  sqlQueries,
  workflowTimeline,
  storageLinks,
  notes,
  comments,
  emailTemplate,
}: {
  formData: FormData;
  workflowSteps: WorkflowStep[];
  layoutTemplates: LayoutTemplate[];
  sqlQueries: SQLQuery[];
  workflowTimeline: WorkflowTimeline;
  storageLinks: StorageLink[];
  notes: Note[];
  comments: Comment[];
  emailTemplate: EmailTemplate;
}): JsonRecord {
  return {
    report_name: formData.report_name,
    payor: formData.payor,
    state: formData.state,
    lob: formData.lob,
    regulatory_body: formData.regulatory_body,
    frequency: formData.frequency,
    due_day: toCatalogDueDay(formData.due_day),
    sla_profile_id: formData.sla_profile_id || null,
    description: formData.description,
    submission_channel: formData.submission_channel,
    selected_layout_template_id: formData.selected_layout_template_id || null,
    report_formats: formData.report_formats
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
    approval_path: [],
    workflow_steps: workflowSteps,
    workflow_timeline: workflowTimeline,
    layout_templates: layoutTemplates.map((template) => ({
      ...template,
      effective_date: toDateString(template.effective_date),
      expiration_date: toDateString(template.expiration_date),
    })),
    sql_queries: sqlQueries,
    storage_links: storageLinks,
    notes,
    comments,
    email_template: buildEmailTemplatePayload(emailTemplate, formData.report_name),
  };
}

// Section: schedule options

export function getDueDayOptions(frequency: FormData['frequency']) {
  switch (frequency) {
    case 'Monthly':
      return Array.from({ length: 28 }, (_, index) => (index + 1).toString());
    case 'Quarterly':
      return ['End of Quarter', '15', '30', '45', '60', '90'];
    case 'Annually':
      return ['End of Year', '30', '60', '90', '120'];
    case 'Ad-Hoc':
      return ['As Needed'];
    default:
      return ['15'];
  }
}
