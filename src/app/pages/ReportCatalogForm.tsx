import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router';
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

// Types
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
  data_type: 'TEXT' | 'NUMBER' | 'DATE' | 'BOOLEAN' | 'CURRENCY' | 'PERCENTAGE';
  is_required: boolean;
  max_length: string;
  description: string;
  validation_rules: string;
};

type LayoutSection = {
  id: string;
  section_type: 'TABLE' | 'CHART' | 'SUMMARY' | 'ROLLUP' | 'PIVOT';
  section_name: string;
  columns: LayoutColumn[];
  chart_type?: 'BAR' | 'LINE' | 'PIE' | 'SCATTER';
  aggregation_type?: 'SUM' | 'AVG' | 'COUNT' | 'MIN' | 'MAX';
};

type LayoutTemplate = {
  id: string;
  template_name: string;
  version: string;
  delimiter: ',' | '|' | '\t' | ';' | 'FIXED_WIDTH';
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
  link_type: 'SHAREPOINT' | 'ONEDRIVE' | 'S3' | 'NETWORK_DRIVE' | 'OTHER';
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

export function ReportCatalogForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const isEditing = !!id;
  const existingReport = location.state?.report;

  const [activeTab, setActiveTab] = useState('basic');
  const [showDatePicker, setShowDatePicker] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>({
    id: '',
    report_name: '',
    payor: 'Medicaid',
    state: 'MN',
    lob: 'Individual',
    regulatory_body: 'SEC',
    frequency: 'Monthly',
    due_day: '15',
    sla_profile_id: 'sla-1',
    description: '',
    report_formats: 'Excel',
    submission_channel: 'API',
    selected_layout_template_id: '',
  });

  const [approvalPath, setApprovalPath] = useState<ApprovalPathStep[]>([]);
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
    body: `Hello {{APPROVER_NAME}},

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
Regulatory Reporting System`,
    include_submission_details: true,
    include_approval_deadline: true,
  });

  // Options
  const payorOptions = ['Medicaid', 'Medicare', 'Exchange'];
  const stateOptions = ['MN', 'TX', 'CA', 'NY', 'FL'];
  const lobOptions = ['Individual', 'Group', 'Large Group'];
  const regulatoryBodyOptions = ['SEC', 'FINRA', 'CFTC', 'OCC', 'FDIC'];
  const frequencyOptions: Array<'Monthly' | 'Quarterly' | 'Annually' | 'Ad-Hoc'> = ['Monthly', 'Quarterly', 'Annually', 'Ad-Hoc'];
  const slaProfileOptions = [
    { id: 'sla-1', name: 'Standard SLA' },
    { id: 'sla-2', name: 'Express SLA' },
    { id: 'sla-3', name: 'Extended SLA' },
  ];
  const submissionChannelOptions = ['API', 'EMAIL', 'MANUAL'];
  const approverRoleOptions = ['Analyst', 'Manager', 'Compliance Officer', 'Legal Counsel', 'Executive', 'Board Member'];
  const approverOptions = [
    { name: 'Mike Chen', email: 'mike.chen@company.com' },
    { name: 'Sarah Johnson', email: 'sarah.johnson@company.com' },
    { name: 'Emily Davis', email: 'emily.davis@company.com' },
    { name: 'John Smith', email: 'john.smith@company.com' },
    { name: 'Robert Williams', email: 'robert.williams@company.com' },
  ];

  const currentUser = 'Sarah Johnson';
  const currentUserRole = 'Manager';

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
  }, [formData.frequency]);

  // Load existing report data if editing
  useEffect(() => {
    if (isEditing && existingReport) {
      setFormData({
        id: existingReport.id,
        report_name: existingReport.report_name,
        payor: existingReport.payor,
        state: existingReport.state,
        lob: existingReport.lob,
        regulatory_body: existingReport.regulatory_body,
        frequency: existingReport.frequency,
        due_day: existingReport.due_day?.toString() || '15',
        sla_profile_id: existingReport.sla_profile_id || 'sla-1',
        description: existingReport.description,
        report_formats: existingReport.report_formats.join(', '),
        submission_channel: existingReport.submission_channel,
        selected_layout_template_id: 'TMPL-001',
      });
      setApprovalPath([...existingReport.approval_path]);
      
      // Mock layout templates
      setLayoutTemplates([
        {
          id: 'TMPL-001',
          template_name: 'Monthly Enrollment Layout',
          version: 'v2.1.0',
          delimiter: ',',
          include_headers: true,
          custom_header_row: 'Member ID,Enrollment Date,Premium Amount,Plan Type',
          include_footers: true,
          footer_content: 'Total Records: {{RECORD_COUNT}}',
          filename_pattern: 'Enrollment_Report_{{YYYY}}_{{MM}}.csv',
          sections: [
            {
              id: 'SEC-001',
              section_type: 'TABLE',
              section_name: 'Enrollment Data',
              columns: [
                { id: 'COL-001', column_name: 'member_id', custom_header: 'Member ID', data_type: 'TEXT', is_required: true, max_length: '20', description: 'Unique member identifier', validation_rules: 'ALPHANUMERIC' },
                { id: 'COL-002', column_name: 'enrollment_date', custom_header: 'Enrollment Date', data_type: 'DATE', is_required: true, max_length: '', description: 'Date of enrollment', validation_rules: 'YYYY-MM-DD' },
                { id: 'COL-003', column_name: 'premium_amount', custom_header: 'Premium Amount', data_type: 'CURRENCY', is_required: true, max_length: '', description: 'Monthly premium', validation_rules: 'POSITIVE' },
              ],
            },
          ],
          effective_date: new Date('2026-01-01'),
          expiration_date: null,
          created_at: '2026-01-01 10:00:00',
          created_by: 'Emily Davis',
          is_active: true,
        },
        {
          id: 'TMPL-002',
          template_name: 'Monthly Enrollment Layout',
          version: 'v1.0.0',
          delimiter: ',',
          include_headers: true,
          custom_header_row: 'Member ID,Enrollment Date',
          include_footers: false,
          footer_content: '',
          filename_pattern: 'Enrollment_Report_{{YYYY}}_{{MM}}.csv',
          sections: [
            {
              id: 'SEC-001',
              section_type: 'TABLE',
              section_name: 'Enrollment Data',
              columns: [
                { id: 'COL-001', column_name: 'member_id', custom_header: 'Member ID', data_type: 'TEXT', is_required: true, max_length: '20', description: 'Unique member identifier', validation_rules: 'ALPHANUMERIC' },
                { id: 'COL-002', column_name: 'enrollment_date', custom_header: 'Enrollment Date', data_type: 'DATE', is_required: true, max_length: '', description: 'Date of enrollment', validation_rules: 'YYYY-MM-DD' },
              ],
            },
          ],
          effective_date: new Date('2025-01-01'),
          expiration_date: new Date('2025-12-31'),
          created_at: '2025-01-01 10:00:00',
          created_by: 'Mike Chen',
          is_active: false,
        },
      ]);

      // Mock SQL queries
      setSqlQueries([
        {
          id: 'SQL-001',
          query_text: `SELECT member_id, enrollment_date, plan_type, premium_amount, status
FROM enrollment 
WHERE period = '{PERIOD}' 
  AND state = '{STATE}'
  AND payor = '{PAYOR}'
ORDER BY enrollment_date DESC`,
          version: 'v2.0.0',
          change_description: 'Added premium_amount column per regulatory requirement',
          created_at: '2026-03-01 09:00:00',
          created_by: 'Mike Chen',
          is_active: true,
        },
        {
          id: 'SQL-002',
          query_text: `SELECT member_id, enrollment_date, plan_type, status
FROM enrollment 
WHERE period = '{PERIOD}' 
  AND state = '{STATE}'
ORDER BY enrollment_date DESC`,
          version: 'v1.0.0',
          change_description: 'Initial query',
          created_at: '2025-01-15 10:00:00',
          created_by: 'Sarah Johnson',
          is_active: false,
        },
      ]);

      // Mock storage links
      setStorageLinks([
        {
          id: 'LINK-001',
          link_type: 'SHAREPOINT',
          link_url: 'https://company.sharepoint.com/sites/regulatory/reports/monthly-enrollment',
          link_name: 'Report Archive - SharePoint',
          description: 'Historical reports and supporting documentation',
          created_at: '2026-01-15 10:00:00',
        },
      ]);

      // Mock notes
      setNotes([
        {
          id: 'NOTE-001',
          content: 'This report requires special validation for leap year dates in February submissions.',
          author: 'Emily Davis',
          created_at: '2026-02-01 14:30:00',
          is_pinned: true,
        },
      ]);

      // Mock comments
      setComments([
        {
          id: 'CMT-001',
          content: 'Updated the layout to include new Premium Amount column per regulatory requirement.',
          author: 'Mike Chen',
          author_role: 'Analyst',
          created_at: '2026-03-01 09:15:00',
          tab_context: 'layout',
        },
        {
          id: 'CMT-002',
          content: 'Modified SQL query to add premium_amount field.',
          author: 'Mike Chen',
          author_role: 'Analyst',
          created_at: '2026-03-01 09:20:00',
          tab_context: 'sql',
        },
      ]);
    } else {
      // New report - set default layout template
      setLayoutTemplates([
        {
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
          created_by: currentUser,
          is_active: true,
        },
      ]);
      setFormData(prev => ({ ...prev, selected_layout_template_id: 'TMPL-DEFAULT' }));
    }
  }, [isEditing, existingReport]);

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
    const newStep: ApprovalPathStep = {
      step_order: approvalPath.length + 1,
      step_name: '',
      approver_role: 'Analyst',
      approver_name: approverOptions[0].name,
      approver_email: approverOptions[0].email,
      is_required: true,
      send_email: false,
      email_template_id: 'TMPL-DEFAULT',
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const reportData = {
      ...formData,
      report_formats: formData.report_formats.split(',').map(f => f.trim()),
      due_day: formData.due_day ? parseInt(formData.due_day) : null,
      approval_path: approvalPath,
      layout_templates: layoutTemplates,
      sql_queries: sqlQueries,
      workflow_timeline: workflowTimeline,
      storage_links: storageLinks,
      notes: notes,
      email_template: emailTemplate,
    };

    console.log(isEditing ? 'Updating report:' : 'Creating report:', reportData);

    navigate('/report-catalog', { 
      state: { 
        successMessage: isEditing ? 'Report updated successfully' : 'Report created successfully',
        reportData 
      } 
    });
  };

  const tabs = [
    { id: 'basic', name: 'Basic Info', icon: FileText },
    { id: 'schedule', name: 'Schedule & Workflow', icon: Clock },
    { id: 'layout', name: 'Layout Templates', icon: Table },
    { id: 'sql', name: 'SQL Query', icon: Database },
    { id: 'approval', name: 'Approval Workflow', icon: GitBranch },
    { id: 'storage', name: 'Storage Links', icon: LinkIcon },
    { id: 'notes', name: 'Notes', icon: StickyNote },
  ];

  // Get current tab comments
  const currentTabComments = comments.filter(c => c.tab_context === activeTab);
  const totalDaysNeeded = workflowTimeline.analyst_start_days + 
    workflowTimeline.manager_review_days + 
    workflowTimeline.compliance_review_days + 
    workflowTimeline.final_approval_days + 
    workflowTimeline.buffer_days;

  return (
    <div className="min-h-screen bg-[#e8f5f0] pb-64">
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
              onClick={handleSubmit}
              className="px-6 py-2.5 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2 font-medium shadow-sm"
            >
              <Save className="w-4 h-4" />
              {isEditing ? 'Save Changes' : 'Create Report'}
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
        <form onSubmit={handleSubmit}>
          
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

          {/* Approval Workflow Tab */}
          {activeTab === 'approval' && (
            <div className="bg-white rounded-lg shadow-sm p-6">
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
                              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                            >
                              <option value="TMPL-DEFAULT">Default Approval Request</option>
                              {/* Additional templates will be loaded from Admin > Email Templates */}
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
                          onClick={() => window.open(link.link_url, '_blank')}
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
                    {comment.tab && (
                      <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600">
                        {tabs.find(t => t.id === comment.tab)?.name}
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
