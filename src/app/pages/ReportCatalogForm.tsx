import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { format } from 'date-fns';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { 
  ArrowLeft, 
  Save, 
  FileText, 
  GitBranch, 
  Code, 
  Plus, 
  Trash2, 
  Settings, 
  Upload, 
  Download,
  Mail,
  MessageSquare,
  Link as LinkIcon,
  Table,
  BarChart3,
  CheckSquare,
  Clock,
  Send,
  Eye,
  Edit3,
  User,
  Calendar as CalendarIcon,
  Copy,
  Database,
  GitCommit,
  AlertCircle,
  StickyNote
} from 'lucide-react';

import {
  createCatalogEntry,
  fetchAdminConfig,
  fetchCatalogEditor,
  fetchEmailTemplates,
  updateCatalogEntry,
  type JsonRecord,
} from '../lib/rrlmsApi';
import { openExternalUrl } from '../lib/download';
import { ROLE_OPTIONS as DEFAULT_ROLE_OPTIONS } from "../lib/domain";
import type {
  AdminConfigData,
  CatalogEditorData,
  EmailTemplateSummary,
} from '../lib/rrlmsModels';

// Types
type WorkflowStep = {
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
  depends_on_step?: number | null;
  auto_complete?: boolean;
};

type ApprovalPathStep = {
  step_order: number;
  step_name: string;
  approver_role: string;
  approver_name: string;
  approver_email: string;
  is_required: boolean;
  send_email: boolean;
  email_template_id: string;
  email_sent_at: string | null;
  approval_link: string | null;
};

type LayoutColumn = {
  id: string;
  column_name: string;
  custom_header: string;
  data_type: string;
  is_required: boolean;
  max_length: string;
  description: string;
  validation_rules: string;
};

type LayoutSection = {
  id: string;
  section_type: string;
  section_name: string;
  columns: LayoutColumn[];
  chart_type?: string;
  aggregation_type?: string;
};

type LayoutTemplate = {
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
  effective_date: Date | null;
  expiration_date: Date | null;
  created_at: string;
  created_by: string;
  is_active: boolean;
};

type SQLQuery = {
  id: string;
  query_text: string;
  version: string;
  change_description: string;
  created_at: string;
  created_by: string;
  is_active: boolean;
};

type WorkflowTimeline = {
  analyst_start_days: number;
  manager_review_days: number;
  compliance_review_days: number;
  final_approval_days: number;
  buffer_days: number;
};

type StorageLink = {
  id: string;
  link_type: string;
  link_url: string;
  link_name: string;
  description: string;
  created_at: string;
};

type Note = {
  id: string;
  content: string;
  author: string;
  created_at: string;
  is_pinned: boolean;
};

type Comment = {
  id: string;
  content: string;
  author: string;
  author_role: string;
  created_at: string;
  tab_context: string;
};

type EmailTemplate = {
  subject: string;
  body: string;
  include_submission_details: boolean;
  include_approval_deadline: boolean;
  logo_url: string;
  brand_color: string;
  blocks_json: JsonRecord[];
};

type FormData = {
  id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  regulatory_body: string;
  frequency: 'Monthly' | 'Quarterly' | 'Annually' | 'Ad-Hoc';
  due_day: string;
  sla_profile_id: string;
  description: string;
  report_formats: string;
  submission_channel: string;
  selected_layout_template_id: string;
};

const DEFAULT_EMAIL_BODY = `Hello {{APPROVER_NAME}},

You have been assigned to review and approve the following regulatory submission:

📊 Report: {{REPORT_NAME}}
📅 Reporting Period: {{PERIOD}}
🏢 Payor/State: {{PAYOR}} - {{STATE}}
⏰ Due Date: {{DUE_DATE}}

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

function formatRoleLabel(value: string) {
  if (value.includes(' ')) {
    return value;
  }

  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizeFrequency(value: string): FormData['frequency'] {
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

function toDateOrNull(value: Date | string | null | undefined) {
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

function getDropdownValues(
  configData: AdminConfigData | null,
  configType: string,
  fallback: string[],
) {
  const values = configData?.dropdowns[configType]
    ?.map((entry) => (configType === 'frequency' ? normalizeFrequency(entry.value) : entry.value))
    .filter((value, index, array) => value !== '' && array.indexOf(value) === index);

  return values && values.length > 0 ? values : fallback;
}

function getPreferredCurrentUser(configData: AdminConfigData | null) {
  return (
    configData?.users.find((user) => user.role === 'MANAGER') ??
    configData?.users[0] ??
    DEFAULT_CURRENT_USER
  );
}

function buildDefaultLayoutTemplate(author: string): LayoutTemplate {
  return {
    id: 'TMPL-DEFAULT',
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

function getEmailBody(template: CatalogEditorData['email_template']) {
  if (!template?.blocks_json?.length) {
    return DEFAULT_EMAIL_BODY;
  }

  const content = template.blocks_json
    .map((block) => (typeof block.content === 'string' ? block.content : ''))
    .filter(Boolean)
    .join('\n\n');

  return content || DEFAULT_EMAIL_BODY;
}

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

function buildCatalogEntryPayload({
  formData,
  approvalPath,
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
  approvalPath: ApprovalPathStep[];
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
    approval_path: approvalPath,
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

export function ReportCatalogForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [activeTab, setActiveTab] = useState('basic');

  const [formData, setFormData] = useState<FormData>({
    id: '',
    report_name: '',
    payor: 'Medicaid',
    state: 'MN',
    lob: 'Individual',
    regulatory_body: 'SEC',
    frequency: 'Monthly',
    due_day: '15',
    sla_profile_id: '',
    description: '',
    report_formats: 'Excel',
    submission_channel: 'API',
    selected_layout_template_id: '',
  });

  const [approvalPath, setApprovalPath] = useState<ApprovalPathStep[]>([]);
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([]);
  const [layoutTemplates, setLayoutTemplates] = useState<LayoutTemplate[]>([]);
  const [sqlQueries, setSqlQueries] = useState<SQLQuery[]>([]);
  const [workflowTimeline, setWorkflowTimeline] = useState<WorkflowTimeline>({
    analyst_start_days: 7,
    manager_review_days: 3,
    compliance_review_days: 2,
    final_approval_days: 2,
    buffer_days: 1,
  });
  const [storageLinks, setStorageLinks] = useState<StorageLink[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newNote, setNewNote] = useState('');
  const [newComment, setNewComment] = useState('');
  const [editingLayoutTemplate, setEditingLayoutTemplate] = useState<LayoutTemplate | null>(null);
  const [newSQLQuery, setNewSQLQuery] = useState('');
  const [newSQLVersion, setNewSQLVersion] = useState('');
  const [newSQLChangeDesc, setNewSQLChangeDesc] = useState('');

  const [emailTemplate, setEmailTemplate] = useState<EmailTemplate>({
    subject: 'Approval Required: {{REPORT_NAME}} - {{PERIOD}}',
    body: DEFAULT_EMAIL_BODY,
    include_submission_details: true,
    include_approval_deadline: true,
    logo_url: '',
    brand_color: '#2d8b5f',
    blocks_json: [],
  });
  const [configData, setConfigData] = useState<AdminConfigData | null>(null);
  const [availableEmailTemplates, setAvailableEmailTemplates] = useState<EmailTemplateSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const currentUserRecord = useMemo(() => getPreferredCurrentUser(configData), [configData]);
  const currentUser = currentUserRecord.name;
  const currentUserRole = formatRoleLabel(currentUserRecord.role);

  const payorOptions = useMemo(
    () => getDropdownValues(configData, 'payor', [formData.payor || 'Medicaid']),
    [configData, formData.payor],
  );
  const stateOptions = useMemo(
    () => getDropdownValues(configData, 'state', [formData.state || 'MN']),
    [configData, formData.state],
  );
  const lobOptions = useMemo(
    () => getDropdownValues(configData, 'lob', [formData.lob || 'Individual']),
    [configData, formData.lob],
  );
  const regulatoryBodyOptions = useMemo(
    () => getDropdownValues(configData, 'regulatoryBody', [formData.regulatory_body || 'SEC']),
    [configData, formData.regulatory_body],
  );
  const frequencyOptions = useMemo(
    () =>
      getDropdownValues(configData, 'frequency', [formData.frequency || 'Monthly'])
        .map(normalizeFrequency)
        .filter((value, index, array) => array.indexOf(value) === index),
    [configData, formData.frequency],
  );
  const slaProfileOptions = useMemo(
    () =>
      configData?.slaProfiles.map((option) => ({
        id: option.id,
        name: option.name,
      })) ?? [],
    [configData],
  );
  const submissionChannelOptions = useMemo(
    () => getDropdownValues(configData, 'submissionChannel', [formData.submission_channel || 'API']),
    [configData, formData.submission_channel],
  );
  const approverOptions = useMemo(() => {
    const options = new Map<string, { name: string; email: string }>();

    configData?.users.forEach((user) => {
      options.set(user.name, { name: user.name, email: user.email });
    });

    approvalPath.forEach((step) => {
      if (!options.has(step.approver_name)) {
        options.set(step.approver_name, {
          name: step.approver_name,
          email: step.approver_email,
        });
      }
    });

    if (options.size === 0) {
      options.set(currentUserRecord.name, {
        name: currentUserRecord.name,
        email: currentUserRecord.email,
      });
    }

    return Array.from(options.values());
  }, [approvalPath, configData, currentUserRecord]);
  const approverRoleOptions = useMemo(() => {
    const roles = new Set<string>();

    configData?.users.forEach((user) => roles.add(formatRoleLabel(user.role)));
    configData?.roleScopes.forEach((scope) => roles.add(formatRoleLabel(scope.role)));
    approvalPath.forEach((step) => roles.add(step.approver_role));

    if (roles.size === 0) {
      DEFAULT_ROLE_OPTIONS.forEach((role) => roles.add(formatRoleLabel(role)));
    }

    return Array.from(roles);
  }, [approvalPath, configData]);
  const emailTemplateChoices = useMemo(() => {
    const templates = new Map<string, string>();

    availableEmailTemplates.forEach((template) => {
      templates.set(template.id, template.name);
    });

    approvalPath.forEach((step) => {
      if (step.email_template_id && !templates.has(step.email_template_id)) {
        templates.set(
          step.email_template_id,
          step.email_template_id === 'TMPL-DEFAULT'
            ? 'Default Approval Request'
            : step.email_template_id,
        );
      }
    });

    if (!templates.has('TMPL-DEFAULT')) {
      templates.set('TMPL-DEFAULT', 'Default Approval Request');
    }

    return Array.from(templates, ([id, name]) => ({ id, name }));
  }, [approvalPath, availableEmailTemplates]);

  // Get due day options based on frequency
  const getDueDayOptions = (frequency: string) => {
    switch (frequency) {
      case 'Monthly':
        return Array.from({ length: 28 }, (_, i) => (i + 1).toString());
      case 'Quarterly':
        return ['End of Quarter', '15', '30', '45', '60', '90'];
      case 'Annually':
        return ['End of Year', '30', '60', '90', '120'];
      case 'Ad-Hoc':
        return ['As Needed'];
      default:
        return ['15'];
    }
  };

  // Update due day when frequency changes
  useEffect(() => {
    const options = getDueDayOptions(formData.frequency);
    if (!options.includes(formData.due_day)) {
      setFormData(prev => ({ ...prev, due_day: options[0] }));
    }
  }, [formData.due_day, formData.frequency]);

  useEffect(() => {
    let isMounted = true;

    async function loadForm() {
      setIsLoading(true);

      try {
        const [nextConfig, nextEmailTemplates, editorData] = await Promise.all([
          fetchAdminConfig(),
          fetchEmailTemplates(),
          isEditing && id ? fetchCatalogEditor(id) : Promise.resolve(null),
        ]);

        if (!isMounted) {
          return;
        }

        setConfigData(nextConfig);
        setAvailableEmailTemplates(nextEmailTemplates);

        if (editorData) {
          const nextFrequency = normalizeFrequency(editorData.frequency);
          const selectedLayoutTemplateId =
            editorData.selected_layout_template_id ||
            editorData.layout_templates.find((template) => template.is_active)?.id ||
            '';

          setFormData({
            id: editorData.id,
            report_name: editorData.report_name,
            payor: editorData.payor,
            state: editorData.state,
            lob: editorData.lob,
            regulatory_body: editorData.regulatory_body,
            frequency: nextFrequency,
            due_day: editorData.due_day?.toString() || getDueDayOptions(nextFrequency)[0],
            sla_profile_id: editorData.sla_profile_id || nextConfig.slaProfiles[0]?.id || '',
            description: editorData.description,
            report_formats: editorData.report_formats.join(', '),
            submission_channel: editorData.submission_channel,
            selected_layout_template_id: selectedLayoutTemplateId,
          });
          setApprovalPath(editorData.approval_path.map((step) => ({
            ...step,
            email_template_id: step.email_template_id || 'TMPL-DEFAULT',
          })));
          setWorkflowSteps(editorData.workflow_steps?.map((step) => ({ ...step })) || []);
          setLayoutTemplates(editorData.layout_templates.map((template) => ({
            ...template,
            effective_date: toDateOrNull(template.effective_date),
            expiration_date: toDateOrNull(template.expiration_date),
          })));
          setSqlQueries(editorData.sql_queries.map((query) => ({ ...query })));
          setWorkflowTimeline({ ...editorData.workflow_timeline });
          setStorageLinks(editorData.storage_links.map((link) => ({ ...link })));
          setNotes(editorData.notes.map((note) => ({ ...note })));
          setComments(editorData.comments.map((comment) => ({ ...comment })));
          setEmailTemplate({
            subject: editorData.email_template?.subject || 'Approval Required: {{REPORT_NAME}} - {{PERIOD}}',
            body: getEmailBody(editorData.email_template),
            include_submission_details: true,
            include_approval_deadline: true,
            logo_url: editorData.email_template?.logo_url || '',
            brand_color: editorData.email_template?.brand_color || '#2d8b5f',
            blocks_json: editorData.email_template?.blocks_json || [],
          });
        } else {
          const defaultTemplate = buildDefaultLayoutTemplate(getPreferredCurrentUser(nextConfig).name);

          setLayoutTemplates([defaultTemplate]);
          setFormData((current) => ({
            ...current,
            payor: getDropdownValues(nextConfig, 'payor', [current.payor || 'Medicaid'])[0],
            state: getDropdownValues(nextConfig, 'state', [current.state || 'MN'])[0],
            lob: getDropdownValues(nextConfig, 'lob', [current.lob || 'Individual'])[0],
            regulatory_body: getDropdownValues(nextConfig, 'regulatoryBody', [current.regulatory_body || 'SEC'])[0],
            frequency: normalizeFrequency(
              getDropdownValues(nextConfig, 'frequency', [current.frequency || 'Monthly'])[0],
            ),
            sla_profile_id: nextConfig.slaProfiles[0]?.id || current.sla_profile_id,
            submission_channel: getDropdownValues(
              nextConfig,
              'submissionChannel',
              [current.submission_channel || 'API'],
            )[0],
            selected_layout_template_id: defaultTemplate.id,
          }));
        }

        setErrorMessage('');
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setErrorMessage(error instanceof Error ? error.message : 'Unable to load report configuration.');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadForm();

    return () => {
      isMounted = false;
    };
  }, [id, isEditing]);

  useEffect(() => {
    if (layoutTemplates.length === 0) {
      return;
    }

    const hasSelectedTemplate = layoutTemplates.some(
      (template) => template.id === formData.selected_layout_template_id,
    );

    if (hasSelectedTemplate) {
      return;
    }

    const nextTemplateId =
      layoutTemplates.find((template) => template.is_active)?.id || layoutTemplates[0].id;

    setFormData((current) => ({
      ...current,
      selected_layout_template_id: nextTemplateId,
    }));
  }, [formData.selected_layout_template_id, layoutTemplates]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Date Picker Component
  const DatePickerInput = ({ 
    value, 
    onChange, 
    label, 
    name 
  }: { 
    value: Date | null; 
    onChange: (date: Date | null) => void; 
    label: string;
    name: string;
  }) => {
    const [inputValue, setInputValue] = useState(value ? format(value, 'MM/dd/yyyy') : '');
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (value) {
        setInputValue(format(value, 'MM/dd/yyyy'));
      }
    }, [value]);

    // Click outside to close
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
      }
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [isOpen]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setInputValue(val);
      
      // Try to parse the date
      const parts = val.split('/');
      if (parts.length === 3) {
        const month = parseInt(parts[0]) - 1;
        const day = parseInt(parts[1]);
        const year = parseInt(parts[2]);
        if (!isNaN(month) && !isNaN(day) && !isNaN(year)) {
          const date = new Date(year, month, day);
          if (date.getMonth() === month) {
            onChange(date);
          }
        }
      }
    };

    return (
      <div className="relative" ref={wrapperRef}>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onFocus={() => setIsOpen(true)}
            placeholder="mm/dd/yyyy"
            className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
          />
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600"
            title={`Select ${label}`}
            aria-label={`Select ${label}`}
          >
            <CalendarIcon className="w-5 h-5" />
          </button>
        </div>
        {isOpen && (
          <div className="absolute z-50 mt-2 bg-white border-2 border-gray-300 rounded-lg shadow-xl p-4">
            <DayPicker
              mode="single"
              selected={value || undefined}
              onSelect={(date) => {
                onChange(date || null);
                if (date) {
                  setInputValue(format(date, 'MM/dd/yyyy'));
                }
                setIsOpen(false);
              }}
              className="rdp-custom"
            />
          </div>
        )}
      </div>
    );
  };

  // Approval Path Handlers
  const handleAddApprovalStep = () => {
    const defaultApprover = approverOptions[0] ?? {
      name: currentUserRecord.name,
      email: currentUserRecord.email,
    };

    const newStep: ApprovalPathStep = {
      step_order: approvalPath.length + 1,
      step_name: '',
      approver_role: formatRoleLabel(DEFAULT_ROLE_OPTIONS[0]),
      approver_name: defaultApprover.name,
      approver_email: defaultApprover.email,
      is_required: true,
      send_email: false,
      email_template_id: emailTemplateChoices[0]?.id || 'TMPL-DEFAULT',
      email_sent_at: null,
      approval_link: null,
    };
    setApprovalPath([...approvalPath, newStep]);
  };

  const handleUpdateApprovalStep = (index: number, field: keyof ApprovalPathStep, value: string | boolean) => {
    const updated = [...approvalPath];
    updated[index] = { ...updated[index], [field]: value };
    
    if (field === 'approver_name') {
      const approver = approverOptions.find(a => a.name === value);
      if (approver) {
        updated[index].approver_email = approver.email;
      }
    }
    
    setApprovalPath(updated);
  };

  const handleRemoveApprovalStep = (index: number) => {
    const updated = approvalPath.filter((_, i) => i !== index);
    updated.forEach((step, i) => step.step_order = i + 1);
    setApprovalPath(updated);
  };

  const handleSendApprovalEmail = (index: number) => {
    const updated = [...approvalPath];
    const approvalLink = `https://rrlms.company.com/approve/${formData.id}/step/${index + 1}?token=abc123xyz`;
    updated[index].approval_link = approvalLink;
    updated[index].email_sent_at = new Date().toISOString();
    setApprovalPath(updated);
    
    alert(`Email sent to ${updated[index].approver_email}\n\nSubject: ${emailTemplate.subject.replace('{{REPORT_NAME}}', formData.report_name)}\n\nApproval Link: ${approvalLink}`);
  };

  // Workflow Step Handlers
  const handleAddWorkflowStep = (stepType: 'APPROVAL' | 'TASK' | 'AUTO_ACTION' = 'TASK') => {
    const defaultAssignee = approverOptions[0] ?? {
      name: currentUserRecord.name,
      email: currentUserRecord.email,
    };

    const newStep: WorkflowStep = {
      step_order: workflowSteps.length + 1,
      step_type: stepType,
      step_name: '',
      assignee_role: formatRoleLabel(DEFAULT_ROLE_OPTIONS[0]),
      assignee_name: defaultAssignee.name,
      assignee_email: defaultAssignee.email,
      is_required: true,
      sla_days: 3,
      task_description: '',
      send_email: true,
      email_template_id: emailTemplateChoices[0]?.id || 'TMPL-DEFAULT',
      depends_on_step: null,
      auto_complete: false,
    };
    setWorkflowSteps([...workflowSteps, newStep]);
  };

  const handleUpdateWorkflowStep = (index: number, field: keyof WorkflowStep, value: any) => {
    const updated = [...workflowSteps];
    updated[index] = { ...updated[index], [field]: value };
    
    if (field === 'assignee_name') {
      const assignee = approverOptions.find(a => a.name === value);
      if (assignee) {
        updated[index].assignee_email = assignee.email;
      }
    }
    
    setWorkflowSteps(updated);
  };

  const handleRemoveWorkflowStep = (index: number) => {
    const updated = workflowSteps.filter((_, i) => i !== index);
    updated.forEach((step, i) => step.step_order = i + 1);
    setWorkflowSteps(updated);
  };

  const handleMoveWorkflowStep = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= workflowSteps.length) return;
    
    const updated = [...workflowSteps];
    [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
    updated.forEach((step, i) => step.step_order = i + 1);
    setWorkflowSteps(updated);
  };

  // Layout Template Handlers
  const handleCloneLayoutTemplate = (template: LayoutTemplate) => {
    const cloned: LayoutTemplate = {
      ...template,
      id: `TMPL-${Date.now()}`,
      template_name: `${template.template_name} (Copy)`,
      version: 'v1.0.0',
      effective_date: new Date(),
      expiration_date: null,
      created_at: new Date().toISOString(),
      created_by: currentUser,
      is_active: false,
    };
    setLayoutTemplates([...layoutTemplates, cloned]);
    setEditingLayoutTemplate(cloned);
  };

  const handleAddLayoutTemplate = () => {
    const newTemplate: LayoutTemplate = {
      id: `TMPL-${Date.now()}`,
      template_name: 'New Layout Template',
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
      created_by: currentUser,
      is_active: false,
    };
    setLayoutTemplates([...layoutTemplates, newTemplate]);
    setEditingLayoutTemplate(newTemplate);
  };

  const handleUpdateLayoutTemplate = (field: keyof LayoutTemplate, value: any) => {
    if (!editingLayoutTemplate) return;
    setEditingLayoutTemplate({ ...editingLayoutTemplate, [field]: value });
  };

  const handleSaveLayoutTemplate = () => {
    if (!editingLayoutTemplate) return;
    const updated = layoutTemplates.map(t => 
      t.id === editingLayoutTemplate.id ? editingLayoutTemplate : t
    );
    setLayoutTemplates(updated);
    setEditingLayoutTemplate(null);
  };

  const handleAddSection = () => {
    if (!editingLayoutTemplate) return;
    const newSection: LayoutSection = {
      id: `SEC-${Date.now()}`,
      section_type: 'TABLE',
      section_name: '',
      columns: [],
    };
    setEditingLayoutTemplate({
      ...editingLayoutTemplate,
      sections: [...editingLayoutTemplate.sections, newSection],
    });
  };

  const handleUpdateSection = (index: number, field: keyof LayoutSection, value: any) => {
    if (!editingLayoutTemplate) return;
    const updated = [...editingLayoutTemplate.sections];
    updated[index] = { ...updated[index], [field]: value };
    setEditingLayoutTemplate({ ...editingLayoutTemplate, sections: updated });
  };

  const handleRemoveSection = (index: number) => {
    if (!editingLayoutTemplate) return;
    const updated = editingLayoutTemplate.sections.filter((_, i) => i !== index);
    setEditingLayoutTemplate({ ...editingLayoutTemplate, sections: updated });
  };

  const handleAddColumn = (sectionIndex: number) => {
    if (!editingLayoutTemplate) return;
    const updated = [...editingLayoutTemplate.sections];
    const newColumn: LayoutColumn = {
      id: `COL-${Date.now()}`,
      column_name: '',
      custom_header: '',
      data_type: 'TEXT',
      is_required: false,
      max_length: '',
      description: '',
      validation_rules: '',
    };
    updated[sectionIndex].columns.push(newColumn);
    setEditingLayoutTemplate({ ...editingLayoutTemplate, sections: updated });
  };

  const handleUpdateColumn = (sectionIndex: number, columnIndex: number, field: keyof LayoutColumn, value: any) => {
    if (!editingLayoutTemplate) return;
    const updated = [...editingLayoutTemplate.sections];
    updated[sectionIndex].columns[columnIndex] = {
      ...updated[sectionIndex].columns[columnIndex],
      [field]: value,
    };
    setEditingLayoutTemplate({ ...editingLayoutTemplate, sections: updated });
  };

  const handleRemoveColumn = (sectionIndex: number, columnIndex: number) => {
    if (!editingLayoutTemplate) return;
    const updated = [...editingLayoutTemplate.sections];
    updated[sectionIndex].columns.splice(columnIndex, 1);
    setEditingLayoutTemplate({ ...editingLayoutTemplate, sections: updated });
  };

  // SQL Query Handlers
  const handleAddSQLQuery = () => {
    if (!newSQLQuery.trim() || !newSQLVersion.trim()) {
      alert('Please enter both query text and version');
      return;
    }

    // Deactivate all previous queries
    const updated = sqlQueries.map(q => ({ ...q, is_active: false }));

    const newQuery: SQLQuery = {
      id: `SQL-${Date.now()}`,
      query_text: newSQLQuery,
      version: newSQLVersion,
      change_description: newSQLChangeDesc,
      created_at: new Date().toISOString(),
      created_by: currentUser,
      is_active: true,
    };

    setSqlQueries([newQuery, ...updated]);
    setNewSQLQuery('');
    setNewSQLVersion('');
    setNewSQLChangeDesc('');
  };

  const handleActivateSQLQuery = (id: string) => {
    const updated = sqlQueries.map(q => ({
      ...q,
      is_active: q.id === id,
    }));
    setSqlQueries(updated);
  };

  // Storage Links Handlers
  const handleAddStorageLink = () => {
    const newLink: StorageLink = {
      id: `LINK-${Date.now()}`,
      link_type: 'SHAREPOINT',
      link_url: '',
      link_name: '',
      description: '',
      created_at: new Date().toISOString(),
    };
    setStorageLinks([...storageLinks, newLink]);
  };

  const handleUpdateStorageLink = (index: number, field: keyof StorageLink, value: string) => {
    const updated = [...storageLinks];
    updated[index] = { ...updated[index], [field]: value };
    setStorageLinks(updated);
  };

  const handleRemoveStorageLink = (index: number) => {
    setStorageLinks(storageLinks.filter((_, i) => i !== index));
  };

  // Notes Handlers
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    const note: Note = {
      id: `NOTE-${Date.now()}`,
      content: newNote,
      author: currentUser,
      created_at: new Date().toISOString(),
      is_pinned: false,
    };
    setNotes([...notes, note]);
    setNewNote('');
  };

  const handleTogglePinNote = (index: number) => {
    const updated = [...notes];
    updated[index].is_pinned = !updated[index].is_pinned;
    setNotes(updated);
  };

  const handleDeleteNote = (index: number) => {
    setNotes(notes.filter((_, i) => i !== index));
  };

  // Comments Handlers
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: `CMT-${Date.now()}`,
      content: newComment,
      author: currentUser,
      author_role: currentUserRole,
      created_at: new Date().toISOString(),
      tab_context: activeTab,
    };
    setComments([...comments, comment]);
    setNewComment('');
  };

  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault();
    setIsSaving(true);
    setErrorMessage('');

    const reportData = buildCatalogEntryPayload({
      formData,
      approvalPath,
      workflowSteps,
      layoutTemplates,
      sqlQueries,
      workflowTimeline,
      storageLinks,
      notes,
      comments,
      emailTemplate,
    });

    try {
      if (isEditing && id) {
        await updateCatalogEntry(id, reportData);
      } else {
        await createCatalogEntry(reportData);
      }

      navigate('/report-catalog', {
        state: {
          successMessage: isEditing ? 'Report updated successfully' : 'Report created successfully',
        },
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to save report definition.');
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'basic', name: 'Basic Info', icon: FileText },
    { id: 'schedule', name: 'Schedule & Workflow', icon: Clock },
    { id: 'layout', name: 'Layout Templates', icon: Table },
    { id: 'sql', name: 'SQL Query', icon: Database },
    { id: 'workflow', name: 'Workflow Steps', icon: GitBranch },
    { id: 'approval', name: 'Legacy Approvals', icon: GitCommit },
    { id: 'storage', name: 'Storage Links', icon: LinkIcon },
    { id: 'notes', name: 'Notes', icon: StickyNote },
  ];

  const totalDaysNeeded = workflowTimeline.analyst_start_days + 
    workflowTimeline.manager_review_days + 
    workflowTimeline.compliance_review_days + 
    workflowTimeline.final_approval_days + 
    workflowTimeline.buffer_days;

  if (isLoading) {
    return (
      <div className="bg-[#e8f5f0] p-6">
        <div className="mx-auto max-w-7xl rounded-lg bg-white px-6 py-12 text-center text-gray-500 shadow-sm">
          Loading report configuration...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#e8f5f0] pb-64">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <button
            onClick={() => navigate('/report-catalog')}
            className="mb-3 flex items-center gap-2 text-gray-600 hover:text-gray-800 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Report Catalog
          </button>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {isEditing ? 'Edit Report' : 'Add New Report'}
              </h1>
              {isEditing && (
                <p className="text-sm text-gray-600 mt-1">Report ID: {formData.id}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={isSaving}
              data-testid="report-form-save"
              className="px-6 py-2.5 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] disabled:cursor-not-allowed disabled:opacity-70 flex items-center gap-2 font-medium shadow-sm"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Report'}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 border-b border-gray-200 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const tabCommentCount = comments.filter(c => c.tab_context === tab.id).length;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  data-testid={`report-form-tab-${tab.id}`}
                  className={`px-4 py-3 flex items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors relative ${
                    activeTab === tab.id
                      ? 'text-[#2d8b5f] border-b-2 border-[#2d8b5f] bg-[#e8f5f0]'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.name}
                  {tabCommentCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 bg-blue-500 text-white text-xs rounded-full">
                      {tabCommentCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {errorMessage && (
          <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <form onSubmit={(event) => void handleSubmit(event)}>
          
          {/* Basic Info Tab */}
          {activeTab === 'basic' && (
            <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Report Name *
                  </label>
                  <input
                    type="text"
                    name="report_name"
                    value={formData.report_name}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Monthly Enrollment Report"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payor *
                  </label>
                  <select
                    name="payor"
                    value={formData.payor}
                    onChange={handleInputChange}
                    required
                    title="Select payor"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  >
                    {payorOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State *
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                    title="Select state"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  >
                    {stateOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Line of Business *
                  </label>
                  <select
                    name="lob"
                    value={formData.lob}
                    onChange={handleInputChange}
                    required
                    title="Select line of business"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  >
                    {lobOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Regulatory Body *
                  </label>
                  <select
                    name="regulatory_body"
                    value={formData.regulatory_body}
                    onChange={handleInputChange}
                    required
                    title="Select regulatory body"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  >
                    {regulatoryBodyOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Brief description of the report purpose and contents..."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Schedule & Workflow Tab */}
          {activeTab === 'schedule' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Report Schedule</h3>
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Frequency *
                    </label>
                    <select
                      name="frequency"
                      value={formData.frequency}
                      onChange={handleInputChange}
                      required
                      title="Select report frequency"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    >
                      {frequencyOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Due Day {formData.frequency !== 'Ad-Hoc' && '(1-31)'}
                    </label>
                    <select
                      name="due_day"
                      value={formData.due_day}
                      onChange={handleInputChange}
                      title="Select due day"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    >
                      {getDueDayOptions(formData.frequency).map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SLA Profile
                    </label>
                    <select
                      name="sla_profile_id"
                      value={formData.sla_profile_id}
                      onChange={handleInputChange}
                      title="Select SLA profile"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    >
                      {slaProfileOptions.map(option => (
                        <option key={option.id} value={option.id}>{option.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Submission Channel *
                    </label>
                    <select
                      name="submission_channel"
                      value={formData.submission_channel}
                      onChange={handleInputChange}
                      required
                      title="Select submission channel"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    >
                      {submissionChannelOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Report Formats *
                    </label>
                    <input
                      type="text"
                      name="report_formats"
                      value={formData.report_formats}
                      onChange={handleInputChange}
                      required
                      placeholder="Excel, PDF, CSV"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                    <p className="text-xs text-gray-500 mt-1">Comma-separated list</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Layout Template *
                    </label>
                    <select
                      name="selected_layout_template_id"
                      value={formData.selected_layout_template_id}
                      onChange={handleInputChange}
                      required
                      title="Select active layout template"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    >
                      {layoutTemplates.filter(t => t.is_active).map(template => (
                        <option key={template.id} value={template.id}>
                          {template.template_name} ({template.version})
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">Active layout templates only</p>
                  </div>
                </div>
              </div>

              {/* Workflow Timeline */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-gray-800">Workflow Timeline</h3>
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-md">
                    <AlertCircle className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-semibold text-blue-800">
                      Total: {totalDaysNeeded} days needed before due date
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-6">
                  Configure how many days before the due date each workflow stage should begin
                </p>
                <div className="grid grid-cols-5 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Analyst Start (days before due)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={workflowTimeline.analyst_start_days}
                      onChange={(e) => setWorkflowTimeline({ ...workflowTimeline, analyst_start_days: parseInt(e.target.value) || 0 })}
                      title="Analyst start days before due date"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Manager Review (days)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={workflowTimeline.manager_review_days}
                      onChange={(e) => setWorkflowTimeline({ ...workflowTimeline, manager_review_days: parseInt(e.target.value) || 0 })}
                      title="Manager review days"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Compliance Review (days)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={workflowTimeline.compliance_review_days}
                      onChange={(e) => setWorkflowTimeline({ ...workflowTimeline, compliance_review_days: parseInt(e.target.value) || 0 })}
                      title="Compliance review days"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Final Approval (days)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={workflowTimeline.final_approval_days}
                      onChange={(e) => setWorkflowTimeline({ ...workflowTimeline, final_approval_days: parseInt(e.target.value) || 0 })}
                      title="Final approval days"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Buffer Days
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={workflowTimeline.buffer_days}
                      onChange={(e) => setWorkflowTimeline({ ...workflowTimeline, buffer_days: parseInt(e.target.value) || 0 })}
                      title="Buffer days"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                </div>

                {/* Timeline Visualization */}
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Timeline Visualization</h4>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-10 bg-blue-500 rounded-l flex items-center justify-center text-white text-xs font-medium">
                      Analyst ({workflowTimeline.analyst_start_days}d)
                    </div>
                    <div className="flex-1 h-10 bg-green-500 flex items-center justify-center text-white text-xs font-medium">
                      Manager ({workflowTimeline.manager_review_days}d)
                    </div>
                    <div className="flex-1 h-10 bg-yellow-500 flex items-center justify-center text-white text-xs font-medium">
                      Compliance ({workflowTimeline.compliance_review_days}d)
                    </div>
                    <div className="flex-1 h-10 bg-purple-500 flex items-center justify-center text-white text-xs font-medium">
                      Final ({workflowTimeline.final_approval_days}d)
                    </div>
                    <div className="flex-1 h-10 bg-gray-400 rounded-r flex items-center justify-center text-white text-xs font-medium">
                      Buffer ({workflowTimeline.buffer_days}d)
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-gray-600 text-center">
                    📅 Start work {totalDaysNeeded} days before the {formData.due_day} deadline to ensure timely submission
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Layout Templates Tab */}
          {activeTab === 'layout' && (
            <div className="space-y-6">
              {!editingLayoutTemplate ? (
                <>
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h2 className="text-lg font-bold text-gray-800">Layout Templates</h2>
                        <p className="text-sm text-gray-600 mt-1">
                          Manage layout versions with effective dates
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddLayoutTemplate}
                        className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2 text-sm"
                      >
                        <Plus className="w-4 h-4" />
                        New Template
                      </button>
                    </div>

                    <div className="space-y-3">
                      {layoutTemplates.map((template) => (
                        <div
                          key={template.id}
                          className={`border-2 rounded-lg p-4 ${
                            template.is_active ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-gray-50'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h4 className="font-semibold text-gray-800">{template.template_name}</h4>
                                <span className="px-2 py-0.5 bg-purple-100 text-purple-800 text-xs font-medium rounded">
                                  {template.version}
                                </span>
                                {template.is_active && (
                                  <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded flex items-center gap-1">
                                    <CheckSquare className="w-3 h-3" />
                                    Active
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                                <div>
                                  <span className="font-medium">Delimiter:</span> {template.delimiter === ',' ? 'Comma' : template.delimiter === '|' ? 'Pipe' : template.delimiter === '\t' ? 'Tab' : template.delimiter === ';' ? 'Semicolon' : 'Fixed Width'}
                                </div>
                                <div>
                                  <span className="font-medium">Sections:</span> {template.sections.length}
                                </div>
                                <div>
                                  <span className="font-medium">Columns:</span> {template.sections.reduce((sum, s) => sum + s.columns.length, 0)}
                                </div>
                                <div className="col-span-3">
                                  <span className="font-medium">Effective:</span>{' '}
                                  {template.effective_date ? format(template.effective_date, 'MM/dd/yyyy') : 'Not set'}{' '}
                                  {template.expiration_date && `- ${format(template.expiration_date, 'MM/dd/yyyy')}`}
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingLayoutTemplate(template)}
                                className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-1"
                              >
                                <Edit3 className="w-3 h-3" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCloneLayoutTemplate(template)}
                                className="px-3 py-1.5 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center gap-1"
                              >
                                <Copy className="w-3 h-3" />
                                Clone
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                /* Editing Layout Template */
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-gray-800">
                        {editingLayoutTemplate.id.startsWith('TMPL-DEFAULT') ? 'Configure' : 'Edit'} Layout Template
                      </h3>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingLayoutTemplate(null)}
                          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveLayoutTemplate}
                          className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2"
                        >
                          <Save className="w-4 h-4" />
                          Save Template
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Template Name *
                        </label>
                        <input
                          type="text"
                          value={editingLayoutTemplate.template_name}
                          onChange={(e) => handleUpdateLayoutTemplate('template_name', e.target.value)}
                          title="Layout template name"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Version *
                        </label>
                        <input
                          type="text"
                          value={editingLayoutTemplate.version}
                          onChange={(e) => handleUpdateLayoutTemplate('version', e.target.value)}
                          placeholder="v1.0.0"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Delimiter *
                        </label>
                        <select
                          value={editingLayoutTemplate.delimiter}
                          onChange={(e) => handleUpdateLayoutTemplate('delimiter', e.target.value)}
                          title="Select layout delimiter"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                        >
                          <option value=",">Comma (,)</option>
                          <option value="|">Pipe (|)</option>
                          <option value={'\t'}>Tab (\t)</option>
                          <option value=";">Semicolon (;)</option>
                          <option value="FIXED_WIDTH">Fixed Width</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Filename Pattern *
                        </label>
                        <input
                          type="text"
                          value={editingLayoutTemplate.filename_pattern}
                          onChange={(e) => handleUpdateLayoutTemplate('filename_pattern', e.target.value)}
                          placeholder="{{REPORT_NAME}}_{{YYYY}}_{{MM}}.csv"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                        />
                      </div>

                      <DatePickerInput
                        label="Effective Date *"
                        name="effective_date"
                        value={editingLayoutTemplate.effective_date}
                        onChange={(date) => handleUpdateLayoutTemplate('effective_date', date)}
                      />

                      <DatePickerInput
                        label="Expiration Date (Optional)"
                        name="expiration_date"
                        value={editingLayoutTemplate.expiration_date}
                        onChange={(date) => handleUpdateLayoutTemplate('expiration_date', date)}
                      />

                      <div className="col-span-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingLayoutTemplate.include_headers}
                            onChange={(e) => handleUpdateLayoutTemplate('include_headers', e.target.checked)}
                            className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f] w-4 h-4"
                          />
                          <span className="text-sm text-gray-700 font-medium">Include Header Row</span>
                        </label>
                      </div>

                      {editingLayoutTemplate.include_headers && (
                        <div className="col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Custom Header Row (Optional - Leave blank to use column names)
                          </label>
                          <input
                            type="text"
                            value={editingLayoutTemplate.custom_header_row}
                            onChange={(e) => handleUpdateLayoutTemplate('custom_header_row', e.target.value)}
                            placeholder="Member ID,Enrollment Date,Premium Amount"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                          />
                          <p className="text-xs text-gray-500 mt-1">Comma-separated header names</p>
                        </div>
                      )}

                      <div className="col-span-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingLayoutTemplate.include_footers}
                            onChange={(e) => handleUpdateLayoutTemplate('include_footers', e.target.checked)}
                            className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f] w-4 h-4"
                          />
                          <span className="text-sm text-gray-700 font-medium">Include Footer Row</span>
                        </label>
                      </div>

                      {editingLayoutTemplate.include_footers && (
                        <div className="col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Footer Content
                          </label>
                          <input
                            type="text"
                            value={editingLayoutTemplate.footer_content}
                            onChange={(e) => handleUpdateLayoutTemplate('footer_content', e.target.value)}
                            placeholder="Total Records: {{RECORD_COUNT}}"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Use <code className="bg-gray-100 px-1 py-0.5 rounded">{'{{RECORD_COUNT}}'}</code> placeholder
                          </p>
                        </div>
                      )}

                      <div className="col-span-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingLayoutTemplate.is_active}
                            onChange={(e) => {
                              handleUpdateLayoutTemplate('is_active', e.target.checked);
                              if (e.target.checked) {
                                // Deactivate all others
                                const updated = layoutTemplates.map(t => ({
                                  ...t,
                                  is_active: t.id === editingLayoutTemplate.id,
                                }));
                                setLayoutTemplates(updated);
                              }
                            }}
                            className="rounded border-gray-300 text-green-600 focus:ring-green-500 w-4 h-4"
                          />
                          <span className="text-sm text-gray-700 font-medium">Set as Active Template</span>
                          <span className="text-xs text-gray-500">(Only one template can be active at a time)</span>
                        </label>
                      </div>
                    </div>

                    {/* Sections */}
                    <div className="border-t border-gray-200 pt-6">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-semibold text-gray-700">Layout Sections</h4>
                        <button
                          type="button"
                          onClick={handleAddSection}
                          className="px-3 py-1.5 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-1 text-sm"
                        >
                          <Plus className="w-4 h-4" />
                          Add Section
                        </button>
                      </div>

                      {editingLayoutTemplate.sections.length === 0 ? (
                        <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                          <Table className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600 mb-3">No sections defined</p>
                          <button
                            type="button"
                            onClick={handleAddSection}
                            className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] inline-flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Add First Section
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {editingLayoutTemplate.sections.map((section, sectionIndex) => (
                            <div key={section.id} className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
                              <div className="flex justify-between items-start mb-4">
                                <div className="flex-1 grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                      Section Name *
                                    </label>
                                    <input
                                      type="text"
                                      value={section.section_name}
                                      onChange={(e) => handleUpdateSection(sectionIndex, 'section_name', e.target.value)}
                                      placeholder="e.g., Enrollment Data"
                                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                      Section Type *
                                    </label>
                                    <select
                                      value={section.section_type}
                                      onChange={(e) => handleUpdateSection(sectionIndex, 'section_type', e.target.value)}
                                      title="Select section type"
                                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                                    >
                                      <option value="TABLE">Data Table</option>
                                      <option value="CHART">Chart/Graph</option>
                                      <option value="SUMMARY">Summary Statistics</option>
                                      <option value="ROLLUP">Rollup/Aggregation</option>
                                      <option value="PIVOT">Pivot Table</option>
                                    </select>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSection(sectionIndex)}
                                  className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded"
                                  title="Remove Section"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>

                              {/* Columns */}
                              <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                  <h5 className="text-sm font-semibold text-gray-700">Columns / Fields</h5>
                                  <button
                                    type="button"
                                    onClick={() => handleAddColumn(sectionIndex)}
                                    className="px-3 py-1.5 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-1 text-xs"
                                  >
                                    <Plus className="w-3 h-3" />
                                    Add Column
                                  </button>
                                </div>

                                {section.columns.length === 0 ? (
                                  <div className="text-center py-6 bg-white rounded-lg border border-dashed border-gray-300">
                                    <p className="text-xs text-gray-600">No columns defined</p>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    {section.columns.map((column, columnIndex) => (
                                      <div key={column.id} className="border border-gray-300 rounded-lg p-3 bg-white">
                                        <div className="grid grid-cols-6 gap-3">
                                          <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                              Column Name *
                                            </label>
                                            <input
                                              type="text"
                                              value={column.column_name}
                                              onChange={(e) => handleUpdateColumn(sectionIndex, columnIndex, 'column_name', e.target.value)}
                                              placeholder="member_id"
                                              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                            />
                                          </div>
                                          <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                              Custom Header
                                            </label>
                                            <input
                                              type="text"
                                              value={column.custom_header}
                                              onChange={(e) => handleUpdateColumn(sectionIndex, columnIndex, 'custom_header', e.target.value)}
                                              placeholder="Member ID"
                                              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                            />
                                          </div>
                                          <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                              Data Type *
                                            </label>
                                            <select
                                              value={column.data_type}
                                              onChange={(e) => handleUpdateColumn(sectionIndex, columnIndex, 'data_type', e.target.value)}
                                              title="Select column data type"
                                              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                            >
                                              <option value="TEXT">Text</option>
                                              <option value="NUMBER">Number</option>
                                              <option value="DATE">Date</option>
                                              <option value="BOOLEAN">Boolean</option>
                                              <option value="CURRENCY">Currency</option>
                                              <option value="PERCENTAGE">Percentage</option>
                                            </select>
                                          </div>
                                          <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                              Max Length
                                            </label>
                                            <input
                                              type="text"
                                              value={column.max_length}
                                              onChange={(e) => handleUpdateColumn(sectionIndex, columnIndex, 'max_length', e.target.value)}
                                              placeholder="20"
                                              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                            />
                                          </div>
                                          <div className="col-span-2">
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                              Validation Rules
                                            </label>
                                            <input
                                              type="text"
                                              value={column.validation_rules}
                                              onChange={(e) => handleUpdateColumn(sectionIndex, columnIndex, 'validation_rules', e.target.value)}
                                              placeholder="ALPHANUMERIC, POSITIVE"
                                              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                            />
                                          </div>
                                          <div className="col-span-5">
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                              Description
                                            </label>
                                            <input
                                              type="text"
                                              value={column.description}
                                              onChange={(e) => handleUpdateColumn(sectionIndex, columnIndex, 'description', e.target.value)}
                                              placeholder="Brief description..."
                                              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#2d8b5f]"
                                            />
                                          </div>
                                          <div className="flex items-end gap-2">
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                              <input
                                                type="checkbox"
                                                checked={column.is_required}
                                                onChange={(e) => handleUpdateColumn(sectionIndex, columnIndex, 'is_required', e.target.checked)}
                                                className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                                              />
                                              <span className="text-xs text-gray-700">Required</span>
                                            </label>
                                            <button
                                              type="button"
                                              onClick={() => handleRemoveColumn(sectionIndex, columnIndex)}
                                              className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                                              title="Remove Column"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SQL Query Tab */}
          {activeTab === 'sql' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start gap-3 mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <Database className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-blue-900">SQL Query Change Control</h4>
                    <p className="text-xs text-blue-700 mt-1">
                      All SQL changes are versioned and tracked. Only one query can be active at a time.
                    </p>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-gray-800 mb-4">Add New SQL Query Version</h3>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Version *
                    </label>
                    <input
                      type="text"
                      value={newSQLVersion}
                      onChange={(e) => setNewSQLVersion(e.target.value)}
                      placeholder="v2.0.0"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Change Description
                    </label>
                    <input
                      type="text"
                      value={newSQLChangeDesc}
                      onChange={(e) => setNewSQLChangeDesc(e.target.value)}
                      placeholder="Describe what changed..."
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SQL Query *
                    </label>
                    <textarea
                      value={newSQLQuery}
                      onChange={(e) => setNewSQLQuery(e.target.value)}
                      rows={12}
                      placeholder="SELECT member_id, enrollment_date, plan_type, status
FROM enrollment 
WHERE period = '{PERIOD}' 
  AND state = '{STATE}'
ORDER BY enrollment_date DESC"
                      className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f] font-mono text-sm"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Use placeholders: <code className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{PERIOD}}'}</code>,{' '}
                      <code className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{STATE}}'}</code>,{' '}
                      <code className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{PAYOR}}'}</code>,{' '}
                      <code className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{YEAR}}'}</code>,{' '}
                      <code className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{QUARTER}}'}</code>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddSQLQuery}
                  className="px-6 py-2.5 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2"
                >
                  <GitCommit className="w-4 h-4" />
                  Commit New Query Version
                </button>
              </div>

              {/* Query History */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Query Version History</h3>
                {sqlQueries.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    <Database className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No query versions yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sqlQueries.map((query) => (
                      <div
                        key={query.id}
                        className={`border-2 rounded-lg p-4 ${
                          query.is_active ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-sm font-semibold rounded">
                              {query.version}
                            </span>
                            {query.is_active && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded flex items-center gap-1">
                                <CheckSquare className="w-3 h-3" />
                                Active
                              </span>
                            )}
                            <span className="text-xs text-gray-600">
                              {new Date(query.created_at).toLocaleString()} by {query.created_by}
                            </span>
                          </div>
                          {!query.is_active && (
                            <button
                              type="button"
                              onClick={() => handleActivateSQLQuery(query.id)}
                              className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700"
                            >
                              Set Active
                            </button>
                          )}
                        </div>
                        {query.change_description && (
                          <p className="text-sm text-gray-700 mb-3">
                            <span className="font-medium">Change:</span> {query.change_description}
                          </p>
                        )}
                        <pre className="bg-gray-800 text-green-400 p-4 rounded-lg overflow-x-auto text-xs">
                          {query.query_text}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Workflow Steps Tab */}
          {activeTab === 'workflow' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Workflow Configuration</h2>
                    <p className="text-sm text-gray-600 mt-2">
                      Design your complete end-to-end workflow with approvals, tasks, and automated actions.
                      Each step can have SLA timelines and email notifications.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddWorkflowStep('TASK')}
                    data-testid="workflow-step-add-task"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2 text-sm"
                  >
                    <CheckSquare className="w-4 h-4" />
                    Add Task
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddWorkflowStep('APPROVAL')}
                    data-testid="workflow-step-add-approval"
                    className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2 text-sm"
                  >
                    <GitBranch className="w-4 h-4" />
                    Add Approval
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddWorkflowStep('AUTO_ACTION')}
                    data-testid="workflow-step-add-auto-action"
                    className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 flex items-center gap-2 text-sm"
                  >
                    <Send className="w-4 h-4" />
                    Add Auto Action
                  </button>
                </div>
              </div>

              {/* Workflow Steps List */}
              {workflowSteps.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                  <GitBranch className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">No Workflow Steps Defined</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Build your custom workflow by adding tasks, approvals, and automated actions.
                    Steps will execute in sequence.
                  </p>
                  <div className="flex gap-2 justify-center">
                    <button
                      type="button"
                      onClick={() => handleAddWorkflowStep('TASK')}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Add First Task
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddWorkflowStep('APPROVAL')}
                      className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f]"
                    >
                      Add First Approval
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {workflowSteps.map((step, index) => (
                    <div
                      key={index}
                      data-testid={`workflow-step-${index + 1}`}
                      className={`bg-white border-2 rounded-lg p-5 shadow-sm transition-colors ${
                        step.step_type === 'APPROVAL' ? 'border-green-200 hover:border-green-400' :
                        step.step_type === 'TASK' ? 'border-blue-200 hover:border-blue-400' :
                        'border-purple-200 hover:border-purple-400'
                      }`}
                    >
                      {/* Step Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-white ${
                            step.step_type === 'APPROVAL' ? 'bg-[#2d8b5f]' :
                            step.step_type === 'TASK' ? 'bg-blue-600' :
                            'bg-purple-600'
                          }`}>
                            {step.step_order}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                step.step_type === 'APPROVAL' ? 'bg-green-100 text-green-800' :
                                step.step_type === 'TASK' ? 'bg-blue-100 text-blue-800' :
                                'bg-purple-100 text-purple-800'
                              }`}>
                                {step.step_type === 'APPROVAL' ? 'Approval' :
                                 step.step_type === 'TASK' ? 'Task' :
                                 'Auto Action'}
                              </span>
                              {step.is_required && (
                                <span className="text-xs text-red-600 font-medium">Required</span>
                              )}
                            </div>
                            <span className="text-sm font-semibold text-gray-700">Step {step.step_order}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleMoveWorkflowStep(index, 'up')}
                            disabled={index === 0}
                            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move Up"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveWorkflowStep(index, 'down')}
                            disabled={index === workflowSteps.length - 1}
                            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move Down"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveWorkflowStep(index)}
                            className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                            title="Remove Step"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Step Configuration */}
                      <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-3">
                          <label className="block text-xs font-medium text-gray-700 mb-1.5">
                            Step Name *
                          </label>
                          <input
                            type="text"
                            value={step.step_name}
                            onChange={(e) => handleUpdateWorkflowStep(index, 'step_name', e.target.value)}
                            placeholder={
                              step.step_type === 'APPROVAL' ? 'e.g., Manager Approval' :
                              step.step_type === 'TASK' ? 'e.g., Validate Data Quality' :
                              'e.g., Send Notification to Regulators'
                            }
                            required
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1.5">
                            {step.step_type === 'APPROVAL' ? 'Approver Name *' : 'Assignee Name *'}
                          </label>
                          <select
                            value={step.assignee_name}
                            onChange={(e) => handleUpdateWorkflowStep(index, 'assignee_name', e.target.value)}
                            required
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                          >
                            {approverOptions.map(approver => (
                              <option key={approver.name} value={approver.name}>{approver.name}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1.5">
                            Role *
                          </label>
                          <select
                            value={step.assignee_role}
                            onChange={(e) => handleUpdateWorkflowStep(index, 'assignee_role', e.target.value)}
                            required
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                          >
                            {approverRoleOptions.map(role => (
                              <option key={role} value={role}>{role}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1.5">
                            SLA Days *
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={step.sla_days}
                            onChange={(e) => handleUpdateWorkflowStep(index, 'sla_days', parseInt(e.target.value) || 1)}
                            required
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                          />
                          <p className="text-xs text-gray-500 mt-1">Days to complete this step</p>
                        </div>

                        {(step.step_type === 'TASK' || step.step_type === 'AUTO_ACTION') && (
                          <div className="col-span-3">
                            <label className="block text-xs font-medium text-gray-700 mb-1.5">
                              Description / Instructions
                            </label>
                            <textarea
                              value={step.task_description}
                              onChange={(e) => handleUpdateWorkflowStep(index, 'task_description', e.target.value)}
                              placeholder={
                                step.step_type === 'TASK' 
                                  ? 'Describe what needs to be done (e.g., Extract enrollment data from source system and validate against business rules)'
                                  : 'Describe the automated action (e.g., Send submission package to state portal via SFTP)'
                              }
                              rows={3}
                              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                            />
                          </div>
                        )}

                        <div className="col-span-3 flex flex-wrap items-center gap-6 mt-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={step.is_required}
                              onChange={(e) => handleUpdateWorkflowStep(index, 'is_required', e.target.checked)}
                              className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f] w-4 h-4"
                            />
                            <span className="text-sm text-gray-700 font-medium">Required Step</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={step.send_email}
                              onChange={(e) => handleUpdateWorkflowStep(index, 'send_email', e.target.checked)}
                              className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f] w-4 h-4"
                            />
                            <span className="text-sm text-gray-700 font-medium">Send Email Notification</span>
                          </label>
                          {step.step_type === 'AUTO_ACTION' && (
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={step.auto_complete || false}
                                onChange={(e) => handleUpdateWorkflowStep(index, 'auto_complete', e.target.checked)}
                                className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f] w-4 h-4"
                              />
                              <span className="text-sm text-gray-700 font-medium">Auto Complete</span>
                            </label>
                          )}
                        </div>

                        {step.send_email && (
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1.5">
                              Email Template
                            </label>
                            <select
                              value={step.email_template_id}
                              onChange={(e) => handleUpdateWorkflowStep(index, 'email_template_id', e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                            >
                              {emailTemplateChoices.map(template => (
                                <option key={template.id} value={template.id}>
                                  {template.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Workflow Summary */}
              {workflowSteps.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Workflow Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total Steps:</span>
                      <span className="font-semibold">{workflowSteps.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Approvals:</span>
                      <span className="font-semibold">{workflowSteps.filter(s => s.step_type === 'APPROVAL').length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Tasks:</span>
                      <span className="font-semibold">{workflowSteps.filter(s => s.step_type === 'TASK').length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Auto Actions:</span>
                      <span className="font-semibold">{workflowSteps.filter(s => s.step_type === 'AUTO_ACTION').length}</span>
                    </div>
                    <div className="flex justify-between text-sm border-t pt-2 mt-2">
                      <span className="text-gray-600">Total SLA Days:</span>
                      <span className="font-semibold text-[#2d8b5f]">
                        {workflowSteps.reduce((sum, s) => sum + s.sla_days, 0)} days
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Legacy Approval Workflow Tab */}
          {activeTab === 'approval' && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
                <p className="text-sm text-yellow-800">
                  <strong>Legacy Mode:</strong> This tab is deprecated. Use the <strong>Workflow Steps</strong> tab for full workflow configuration with tasks, approvals, and auto-actions.
                </p>
              </div>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">Approval Workflow Configuration</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Define the approval steps and reviewers for this report
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddApprovalStep}
                  className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2 text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add Step
                </button>
              </div>

              {approvalPath.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <GitBranch className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">No approval steps defined</p>
                  <p className="text-sm text-gray-500 mb-4">Add approval steps to define the review workflow for this report</p>
                  <button
                    type="button"
                    onClick={handleAddApprovalStep}
                    className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] inline-flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add First Step
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {approvalPath.map((step, index) => (
                    <div key={index} className="border-2 border-gray-200 rounded-lg p-5 bg-gray-50 hover:border-[#2d8b5f] transition-colors">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-[#2d8b5f] text-white rounded-full font-semibold text-sm">
                            {step.step_order}
                          </div>
                          <span className="text-sm font-semibold text-gray-700">Step {step.step_order}</span>
                          {step.email_sent_at && (
                            <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                              <CheckSquare className="w-3 h-3" />
                              Email sent {new Date(step.email_sent_at).toLocaleString()}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {step.send_email && !step.email_sent_at && (
                            <button
                              type="button"
                              onClick={() => handleSendApprovalEmail(index)}
                              className="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-1 text-sm"
                            >
                              <Send className="w-3 h-3" />
                              Send Email
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveApprovalStep(index)}
                            className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded"
                            title="Remove Step"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-3">
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            Step Name *
                          </label>
                          <input
                            type="text"
                            value={step.step_name}
                            onChange={(e) => handleUpdateApprovalStep(index, 'step_name', e.target.value)}
                            placeholder="e.g., Manager Approval"
                            required
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            Approver Name *
                          </label>
                          <select
                            value={step.approver_name}
                            onChange={(e) => handleUpdateApprovalStep(index, 'approver_name', e.target.value)}
                            required
                            title="Select approver name"
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                          >
                            {approverOptions.map(approver => (
                              <option key={approver.name} value={approver.name}>{approver.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            Approver Role *
                          </label>
                          <select
                            value={step.approver_role}
                            onChange={(e) => handleUpdateApprovalStep(index, 'approver_role', e.target.value)}
                            required
                            title="Select approver role"
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                          >
                            {approverRoleOptions.map(role => (
                              <option key={role} value={role}>{role}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            Email Address *
                          </label>
                          <input
                            type="email"
                            value={step.approver_email}
                            onChange={(e) => handleUpdateApprovalStep(index, 'approver_email', e.target.value)}
                            required
                            title="Approver email address"
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f] bg-gray-100"
                            readOnly
                          />
                        </div>
                        <div className="col-span-3 flex items-center gap-6">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={step.is_required}
                              onChange={(e) => handleUpdateApprovalStep(index, 'is_required', e.target.checked)}
                              className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f] w-4 h-4"
                            />
                            <span className="text-sm text-gray-700 font-medium">Required Approval</span>
                            <span className="text-xs text-gray-500">(Submission cannot proceed without this)</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={step.send_email}
                              onChange={(e) => handleUpdateApprovalStep(index, 'send_email', e.target.checked)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                            />
                            <span className="text-sm text-gray-700 font-medium">Send Email Notification</span>
                            <span className="text-xs text-gray-500">(Optional - sends approval request via email)</span>
                          </label>
                        </div>
                        {step.send_email && (
                          <div className="col-span-3">
                            <label className="block text-xs font-medium text-gray-600 mb-1.5">
                              Email Template *
                            </label>
                            <select
                              value={step.email_template_id}
                              onChange={(e) => handleUpdateApprovalStep(index, 'email_template_id', e.target.value)}
                              required
                              title="Select approval email template"
                              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                            >
                              {emailTemplateChoices.map((template) => (
                                <option key={template.id} value={template.id}>{template.name}</option>
                              ))}
                            </select>
                            <p className="text-xs text-gray-500 mt-1">
                              Manage templates in <a href="/admin/email-templates" target="_blank" className="text-blue-600 hover:underline">Admin → Email Templates</a>
                            </p>
                          </div>
                        )}
                        {step.approval_link && (
                          <div className="col-span-3 bg-blue-50 border border-blue-200 rounded-md p-3">
                            <p className="text-xs font-medium text-blue-800 mb-1">Approval Link Generated:</p>
                            <code className="text-xs text-blue-700 break-all">{step.approval_link}</code>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Storage Links Tab */}
          {activeTab === 'storage' && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">Storage & Document Links</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Add links to SharePoint, OneDrive, or other storage locations where reports are stored
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddStorageLink}
                  className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2 text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add Link
                </button>
              </div>

              {storageLinks.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <LinkIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">No storage links defined</p>
                  <p className="text-sm text-gray-500 mb-4">Add links to document repositories and storage locations</p>
                  <button
                    type="button"
                    onClick={handleAddStorageLink}
                    className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] inline-flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add First Link
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {storageLinks.map((link, index) => (
                    <div key={link.id} className="border border-gray-200 rounded-lg p-5 bg-gray-50">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            Link Name *
                          </label>
                          <input
                            type="text"
                            value={link.link_name}
                            onChange={(e) => handleUpdateStorageLink(index, 'link_name', e.target.value)}
                            placeholder="e.g., Report Archive - SharePoint"
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            Link Type *
                          </label>
                          <select
                            value={link.link_type}
                            onChange={(e) => handleUpdateStorageLink(index, 'link_type', e.target.value)}
                            title="Select storage link type"
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                          >
                            <option value="SHAREPOINT">SharePoint</option>
                            <option value="ONEDRIVE">OneDrive</option>
                            <option value="S3">AWS S3</option>
                            <option value="NETWORK_DRIVE">Network Drive</option>
                            <option value="OTHER">Other</option>
                          </select>
                        </div>
                        <div className="col-span-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            URL / Path *
                          </label>
                          <input
                            type="text"
                            value={link.link_url}
                            onChange={(e) => handleUpdateStorageLink(index, 'link_url', e.target.value)}
                            placeholder="https://company.sharepoint.com/..."
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            Description
                          </label>
                          <textarea
                            value={link.description}
                            onChange={(e) => handleUpdateStorageLink(index, 'description', e.target.value)}
                            rows={2}
                            placeholder="Brief description of what's stored here..."
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                          />
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-200">
                        <button
                          type="button"
                          onClick={() => {
                            try {
                              openExternalUrl(link.link_url);
                              setErrorMessage('');
                            } catch (error) {
                              setErrorMessage(
                                error instanceof Error ? error.message : 'Unable to open storage link.',
                              );
                            }
                          }}
                          disabled={!link.link_url}
                          className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 disabled:text-gray-400 disabled:cursor-not-allowed"
                        >
                          <LinkIcon className="w-3 h-3" />
                          Open Link
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveStorageLink(index)}
                          className="text-sm text-red-600 hover:text-red-800 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Notes Tab */}
          {activeTab === 'notes' && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">General Notes</h2>
              <form onSubmit={handleAddNote} className="mb-6">
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a note about this report configuration..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                />
                <button
                  type="submit"
                  className="mt-2 px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Note
                </button>
              </form>

              <div className="space-y-3">
                {notes.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    <MessageSquare className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No notes yet</p>
                  </div>
                ) : (
                  notes.sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0)).map((note, index) => (
                    <div
                      key={note.id}
                      className={`border-l-4 rounded p-4 ${
                        note.is_pinned
                          ? 'border-yellow-500 bg-yellow-50'
                          : 'border-gray-300 bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="font-semibold text-sm text-gray-800">{note.author}</span>
                          <span className="text-xs text-gray-500">{new Date(note.created_at).toLocaleString()}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleTogglePinNote(index)}
                            className={`text-xs ${
                              note.is_pinned ? 'text-yellow-600' : 'text-gray-400'
                            } hover:text-yellow-700`}
                            title={note.is_pinned ? 'Unpin' : 'Pin'}
                          >
                            📌
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(index)}
                            className="text-xs text-red-600 hover:text-red-800"
                            title="Delete note"
                            aria-label="Delete note"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700">{note.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Report-Wide Discussion Section */}
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 border-t border-gray-200 mt-8">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#2d8b5f]" />
              Report Discussion
              <span className="text-sm font-normal text-gray-600">
                ({comments.length} {comments.length === 1 ? 'comment' : 'comments'} total)
              </span>
            </h3>
          </div>

          <form onSubmit={handleAddComment} className="mb-6">
            <div className="flex gap-3">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a discussion comment for this report..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f] bg-white shadow-sm"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#2d8b5f] text-white rounded-lg hover:bg-[#3d9b6f] flex items-center gap-2 shadow-sm"
              >
                <Send className="w-4 h-4" />
                Post
              </button>
            </div>
          </form>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {comments.length === 0 ? (
              <div className="text-center py-8 bg-white rounded-lg border border-dashed border-gray-300">
                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-600">No discussion comments yet</p>
                <p className="text-xs text-gray-500 mt-1">Start the conversation about this report</p>
              </div>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="border-l-4 border-[#2d8b5f] bg-white px-4 py-3 rounded-r-lg shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-[#2d8b5f] text-white flex items-center justify-center font-bold text-sm">
                      {comment.author.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800">{comment.author}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">{comment.author_role}</span>
                      </div>
                      <span className="text-xs text-gray-500">{new Date(comment.created_at).toLocaleString()}</span>
                    </div>
                    {comment.tab_context && (
                      <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600">
                        {tabs.find(t => t.id === comment.tab_context)?.name}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed">{comment.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
