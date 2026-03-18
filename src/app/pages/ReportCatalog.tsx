import { useState } from 'react';
import { Plus, Edit, Power, Eye, Search, X, FileText, Code, FileSpreadsheet, History, Calendar, List, Send, GitBranch, UserCheck, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router';

type ApprovalPathStep = {
  step_order: number;
  step_name: string;
  approver_role: string;
  approver_name: string;
  is_required: boolean;
};

type Report = {
  id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  regulatory_body: string;
  frequency: 'Monthly' | 'Quarterly' | 'Annually' | 'Ad-Hoc';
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

type SubmissionRecord = {
  id: string;
  catalog_id: string;
  period: string;
  due_date: string;
  submitted_date: string | null;
  status: string;
  format_used: string;
  submitted_by: string | null;
};

export function ReportCatalog() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([
    {
      id: 'RPT-001',
      report_name: 'Monthly Enrollment Report',
      payor: 'Medicaid',
      state: 'MN',
      lob: 'Individual',
      regulatory_body: 'SEC',
      frequency: 'Monthly',
      due_day: 15,
      sla_profile_id: 'sla-1',
      description: 'Monthly enrollment statistics and member data',
      queries: `SELECT member_id, enrollment_date, plan_type, status
FROM enrollment 
WHERE period = '{PERIOD}' 
  AND state = 'MN'
ORDER BY enrollment_date DESC`,
      report_formats: ['Excel', 'CSV', 'PDF'],
      submission_channel: 'API',
      layout_version: 'v2.1.0',
      approval_path: [
        { step_order: 1, step_name: 'Analyst Review', approver_role: 'Analyst', approver_name: 'Mike Chen', is_required: true },
        { step_order: 2, step_name: 'Manager Approval', approver_role: 'Manager', approver_name: 'Sarah Johnson', is_required: true },
        { step_order: 3, step_name: 'Compliance Review', approver_role: 'Compliance Officer', approver_name: 'Emily Davis', is_required: true },
      ],
      is_active: 1,
      created_at: '2026-01-15',
      created_by: 'Sarah Johnson',
      updated_at: '2026-01-15',
      updated_by: 'Sarah Johnson',
      deactivated_at: null,
      deactivated_by: null,
    },
    {
      id: 'RPT-002',
      report_name: 'Quarterly Financial Summary',
      payor: 'Medicare',
      state: 'TX',
      lob: 'Group',
      regulatory_body: 'FINRA',
      frequency: 'Quarterly',
      due_day: 30,
      sla_profile_id: 'sla-2',
      description: 'Quarterly financial performance and metrics',
      queries: `SELECT 
  quarter,
  total_revenue,
  total_expenses,
  net_income,
  member_count
FROM financial_summary
WHERE quarter = '{QUARTER}'
  AND state = 'TX'`,
      report_formats: ['Excel', 'PDF'],
      submission_channel: 'EMAIL',
      layout_version: 'v1.5.2',
      approval_path: [
        { step_order: 1, step_name: 'Financial Analyst Review', approver_role: 'Analyst', approver_name: 'John Smith', is_required: true },
        { step_order: 2, step_name: 'CFO Approval', approver_role: 'Manager', approver_name: 'Sarah Johnson', is_required: true },
      ],
      is_active: 1,
      created_at: '2026-01-20',
      created_by: 'Mike Chen',
      updated_at: '2026-02-10',
      updated_by: 'Sarah Johnson',
      deactivated_at: null,
      deactivated_by: null,
    },
    {
      id: 'RPT-003',
      report_name: 'Annual Compliance Review',
      payor: 'Exchange',
      state: 'CA',
      lob: 'Large Group',
      regulatory_body: 'CFTC',
      frequency: 'Annually',
      due_day: 31,
      sla_profile_id: 'sla-3',
      description: 'Annual compliance and regulatory review',
      queries: `SELECT 
  compliance_area,
  status,
  findings,
  remediation_plan
FROM compliance_reviews
WHERE review_year = '{YEAR}'`,
      report_formats: ['PDF', 'Word'],
      submission_channel: 'MANUAL',
      layout_version: 'v3.0.1',
      approval_path: [
        { step_order: 1, step_name: 'Compliance Analyst Review', approver_role: 'Analyst', approver_name: 'Emily Davis', is_required: true },
        { step_order: 2, step_name: 'Legal Review', approver_role: 'Legal Counsel', approver_name: 'Robert Williams', is_required: true },
        { step_order: 3, step_name: 'Executive Approval', approver_role: 'Executive', approver_name: 'Sarah Johnson', is_required: true },
        { step_order: 4, step_name: 'Board Review', approver_role: 'Board Member', approver_name: 'Board Committee', is_required: false },
      ],
      is_active: 1,
      created_at: '2026-02-01',
      created_by: 'Emily Davis',
      updated_at: '2026-02-01',
      updated_by: 'Emily Davis',
      deactivated_at: null,
      deactivated_by: null,
    },
    {
      id: 'RPT-004',
      report_name: 'Claims Analysis Report',
      payor: 'Medicaid',
      state: 'NY',
      lob: 'Individual',
      regulatory_body: 'OCC',
      frequency: 'Monthly',
      due_day: 10,
      sla_profile_id: 'sla-1',
      description: 'Monthly claims processing and analysis',
      queries: `SELECT 
  claim_id,
  claim_date,
  claim_amount,
  processing_status,
  denial_reason
FROM claims
WHERE claim_month = '{MONTH}'
  AND state = 'NY'`,
      report_formats: ['Excel', 'CSV'],
      submission_channel: 'API',
      layout_version: 'v1.8.0',
      approval_path: [
        { step_order: 1, step_name: 'Claims Analyst Review', approver_role: 'Analyst', approver_name: 'John Smith', is_required: true },
        { step_order: 2, step_name: 'Manager Approval', approver_role: 'Manager', approver_name: 'Mike Chen', is_required: true },
      ],
      is_active: 1,
      created_at: '2026-02-10',
      created_by: 'John Smith',
      updated_at: '2026-02-10',
      updated_by: 'John Smith',
      deactivated_at: null,
      deactivated_by: null,
    },
    {
      id: 'RPT-005',
      report_name: 'Provider Network Update',
      payor: 'Medicare',
      state: 'FL',
      lob: 'Group',
      regulatory_body: 'FDIC',
      frequency: 'Quarterly',
      due_day: 15,
      sla_profile_id: 'sla-2',
      description: 'Quarterly provider network status update',
      queries: `SELECT 
  provider_id,
  provider_name,
  specialty,
  network_status
FROM providers
WHERE quarter = '{QUARTER}'`,
      report_formats: ['Excel'],
      submission_channel: 'EMAIL',
      layout_version: 'v2.0.0',
      approval_path: [
        { step_order: 1, step_name: 'Network Analyst Review', approver_role: 'Analyst', approver_name: 'Mike Chen', is_required: true },
      ],
      is_active: 0,
      created_at: '2026-01-05',
      created_by: 'Mike Chen',
      updated_at: '2026-03-01',
      updated_by: 'Sarah Johnson',
      deactivated_at: '2026-03-01',
      deactivated_by: 'Sarah Johnson',
    },
  ]);

  // Mock submission history data
  const [submissionHistory] = useState<SubmissionRecord[]>([
    {
      id: 'SUB-001',
      catalog_id: 'RPT-001',
      period: 'January 2026',
      due_date: '2026-02-15',
      submitted_date: '2026-02-12',
      status: 'Completed',
      format_used: 'Excel',
      submitted_by: 'Mike Chen',
    },
    {
      id: 'SUB-002',
      catalog_id: 'RPT-001',
      period: 'February 2026',
      due_date: '2026-03-15',
      submitted_date: '2026-03-14',
      status: 'Completed',
      format_used: 'CSV',
      submitted_by: 'Emily Davis',
    },
    {
      id: 'SUB-003',
      catalog_id: 'RPT-001',
      period: 'March 2026',
      due_date: '2026-04-15',
      submitted_date: null,
      status: 'Open',
      format_used: 'Excel',
      submitted_by: null,
    },
    {
      id: 'SUB-004',
      catalog_id: 'RPT-002',
      period: 'Q1 2026',
      due_date: '2026-04-30',
      submitted_date: null,
      status: 'Open',
      format_used: 'Excel',
      submitted_by: null,
    },
  ]);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [viewingReport, setViewingReport] = useState<Report | null>(null);
  const [submittingReport, setSubmittingReport] = useState<Report | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  const [submissionFormData, setSubmissionFormData] = useState({
    period_start: new Date().toISOString().split('T')[0],
    period_end: new Date().toISOString().split('T')[0],
    report_format: '',
    submission_date: new Date().toISOString().split('T')[0],
    comments: '',
    artifact_url: '',
  });

  const currentUser = 'Sarah Johnson'; // This would come from auth context

  const handleAddNew = () => {
    navigate('/report-catalog/new');
  };

  const handleEdit = (report: Report) => {
    navigate(`/report-catalog/edit/${report.id}`, { state: { report } });
  };

  const handleViewDetails = (report: Report) => {
    setViewingReport(report);
    setShowDetailModal(true);
  };

  const handleDeactivate = (report: Report) => {
    if (window.confirm(`Are you sure you want to deactivate "${report.report_name}"?`)) {
      const now = new Date().toISOString().split('T')[0];
      setReports(prev =>
        prev.map(r =>
          r.id === report.id
            ? { 
                ...r, 
                is_active: 0, 
                updated_at: now, 
                updated_by: currentUser,
                deactivated_at: now,
                deactivated_by: currentUser,
              }
            : r
        )
      );
    }
  };

  const handleActivate = (report: Report) => {
    if (window.confirm(`Are you sure you want to reactivate "${report.report_name}"?`)) {
      const now = new Date().toISOString().split('T')[0];
      setReports(prev =>
        prev.map(r =>
          r.id === report.id
            ? { 
                ...r, 
                is_active: 1, 
                updated_at: now, 
                updated_by: currentUser,
                deactivated_at: null,
                deactivated_by: null,
              }
            : r
        )
      );
    }
  };



  const handleSubmissionInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setSubmissionFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleStartSubmission = (report: Report) => {
    setSubmittingReport(report);
    setSubmissionFormData({
      period_start: '',
      period_end: '',
      report_format: report.report_formats[0] || '',
      submission_date: new Date().toISOString().split('T')[0],
      comments: '',
      artifact_url: '',
    });
    setShowSubmissionModal(true);
  };

  const handleSubmissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!submittingReport) return;

    // Create a new submission instance
    const submissionId = `SUB-2026-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    
    // In a real app, this would make an API call to create the submission
    console.log('Creating new submission:', {
      submission_id: submissionId,
      report_id: submittingReport.id,
      report_name: submittingReport.report_name,
      payor: submittingReport.payor,
      state: submittingReport.state,
      lob: submittingReport.lob,
      period_start: submissionFormData.period_start,
      period_end: submissionFormData.period_end,
      report_format: submissionFormData.report_format,
      layout_version: submittingReport.layout_version, // Attach layout version from report definition
      approval_path: submittingReport.approval_path, // Attach approval path from report definition
      workflow_state: 'ANALYST_PRODUCTION',
      comments: submissionFormData.comments,
      artifact_url: submissionFormData.artifact_url,
      created_by: currentUser,
      created_at: new Date().toISOString(),
    });

    // Close modal
    setShowSubmissionModal(false);
    
    // Navigate to submission detail page (we'll use a mock ID for now)
    // In production, this would use the actual ID returned from the API
    navigate(`/submission/${submissionId}`);
  };

  // Filter reports
  const filteredReports = reports.filter(report => {
    const matchesSearch =
      report.report_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.payor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.state.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesActive = showInactive || report.is_active === 1;
    
    return matchesSearch && matchesActive;
  });

  const activeCount = reports.filter(r => r.is_active === 1).length;
  const inactiveCount = reports.filter(r => r.is_active === 0).length;

  // Get submission history for a specific report
  const getReportSubmissions = (catalogId: string) => {
    return submissionHistory.filter(sub => sub.catalog_id === catalogId);
  };

  return (
    <div className="p-6 bg-[#e8f5f0] min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Report Catalog</h1>
        <p className="text-gray-600">Manage regulatory report definitions and configurations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Reports</div>
          <div className="text-2xl font-bold text-gray-800">{reports.length}</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Active Reports</div>
          <div className="text-2xl font-bold text-[#2d8b5f]">{activeCount}</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Inactive Reports</div>
          <div className="text-2xl font-bold text-gray-400">{inactiveCount}</div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex justify-between items-center gap-4">
          <div className="flex-1 flex gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              />
            </div>

            {/* Show Inactive Toggle */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
                className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
              />
              <span className="text-sm text-gray-700">Show Inactive</span>
            </label>
          </div>

          {/* Add New Button */}
          <button
            onClick={handleAddNew}
            className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Report
          </button>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Report ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Report Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payor/State/LOB
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Frequency
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Updated
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No reports found. {searchTerm && 'Try a different search term or '}
                    <button
                      onClick={handleAddNew}
                      className="text-[#2d8b5f] hover:underline"
                    >
                      add a new report
                    </button>
                    .
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => (
                  <tr
                    key={report.id}
                    className={`hover:bg-gray-50 ${report.is_active === 0 ? 'opacity-60' : ''}`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {report.id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="font-medium">{report.report_name}</div>
                      {report.description && (
                        <div className="text-xs text-gray-500 mt-1 line-clamp-1">{report.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div>{report.payor}</div>
                      <div className="text-xs text-gray-500">{report.state} • {report.lob}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      <div>{report.frequency}</div>
                      {report.due_day && (
                        <div className="text-xs text-gray-500">Day {report.due_day}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {report.is_active === 1 ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      ) : (
                        <div>
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                            Inactive
                          </span>
                          {report.deactivated_at && (
                            <div className="text-xs text-gray-500 mt-1">
                              {report.deactivated_at}
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      <div>{report.updated_at}</div>
                      <div className="text-xs text-gray-500">{report.updated_by}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        {report.is_active === 1 && (
                          <button
                            onClick={() => handleStartSubmission(report)}
                            className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-1.5 text-xs font-medium"
                            title="Submit Report"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Submit
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/submission-queue?report_definition_id=${report.id}`)}
                          className="px-3 py-1.5 bg-purple-500 text-white rounded hover:bg-purple-600 flex items-center gap-1.5 text-xs font-medium"
                          title="View Submissions"
                        >
                          <List className="w-3.5 h-3.5" />
                          Submissions
                        </button>
                        <button
                          onClick={() => handleViewDetails(report)}
                          className="px-3 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-1.5 text-xs font-medium"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Details
                        </button>
                        <button
                          onClick={() => handleEdit(report)}
                          className="px-3 py-1.5 bg-gray-500 text-white rounded hover:bg-gray-600 flex items-center gap-1.5 text-xs font-medium"
                          title="Edit Report"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        {report.is_active === 1 ? (
                          <button
                            onClick={() => handleDeactivate(report)}
                            className="px-3 py-1.5 bg-red-500 text-white rounded hover:bg-red-600 flex items-center gap-1.5 text-xs font-medium"
                            title="Deactivate"
                          >
                            <Power className="w-3.5 h-3.5" />
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={() => handleActivate(report)}
                            className="px-3 py-1.5 bg-green-500 text-white rounded hover:bg-green-600 flex items-center gap-1.5 text-xs font-medium"
                            title="Reactivate"
                          >
                            <Power className="w-3.5 h-3.5" />
                            Activate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && viewingReport && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-10 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-2 border-gray-300">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingReport ? 'Edit Report' : 'Add New Report'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {/* Report Name */}
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Report Name *
                      </label>
                      <input
                        type="text"
                        name="report_name"
                        value={formData.report_name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>

                    {/* Payor */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Payor *
                      </label>
                      <select
                        name="payor"
                        value={formData.payor}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      >
                        {payorOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>

                    {/* State */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        State *
                      </label>
                      <select
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      >
                        {stateOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>

                    {/* LOB */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Line of Business *
                      </label>
                      <select
                        name="lob"
                        value={formData.lob}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      >
                        {lobOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>

                    {/* Regulatory Body */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Regulatory Body *
                      </label>
                      <select
                        name="regulatory_body"
                        value={formData.regulatory_body}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      >
                        {regulatoryBodyOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>

                    {/* Frequency */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Frequency *
                      </label>
                      <select
                        name="frequency"
                        value={formData.frequency}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      >
                        {frequencyOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>

                    {/* Due Day */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Due Day (1-31)
                      </label>
                      <input
                        type="number"
                        name="due_day"
                        value={formData.due_day}
                        onChange={handleInputChange}
                        min="1"
                        max="31"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>

                    {/* SLA Profile */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        SLA Profile
                      </label>
                      <select
                        name="sla_profile_id"
                        value={formData.sla_profile_id}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      >
                        {slaProfileOptions.map(option => (
                          <option key={option.id} value={option.id}>{option.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Submission Channel */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Submission Channel
                      </label>
                      <select
                        name="submission_channel"
                        value={formData.submission_channel}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      >
                        {submissionChannelOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>

                    {/* Report Formats */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Report Formats (comma-separated)
                      </label>
                      <input
                        type="text"
                        name="report_formats"
                        value={formData.report_formats}
                        onChange={handleInputChange}
                        placeholder="Excel, PDF, CSV"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>

                    {/* Layout Version */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Layout Version *
                      </label>
                      <input
                        type="text"
                        name="layout_version"
                        value={formData.layout_version}
                        onChange={handleInputChange}
                        required
                        placeholder="v1.0.0"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Semantic version (e.g., v1.0.0, v2.1.3)
                      </p>
                    </div>

                    {/* Description */}
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>
                  </div>
                </div>

                {/* Approval Path Configuration */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <GitBranch className="w-5 h-5 text-[#2d8b5f]" />
                    Approval Path
                  </h3>
                  <div className="space-y-3">
                    {approvalPath.length === 0 ? (
                      <div className="text-center py-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                        <p className="text-gray-600 mb-3">No approval steps defined</p>
                        <button
                          type="button"
                          onClick={handleAddApprovalStep}
                          className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] inline-flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          Add Approval Step
                        </button>
                      </div>
                    ) : (
                      <>
                        {approvalPath.map((step, index) => (
                          <div key={index} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-semibold text-gray-700">
                                Step {step.step_order}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveApprovalStep(index)}
                                className="text-red-600 hover:text-red-800"
                                title="Remove Step"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Step Name
                                </label>
                                <input
                                  type="text"
                                  value={step.step_name}
                                  onChange={(e) => handleUpdateApprovalStep(index, 'step_name', e.target.value)}
                                  placeholder="e.g., Manager Approval"
                                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Approver Role
                                </label>
                                <select
                                  value={step.approver_role}
                                  onChange={(e) => handleUpdateApprovalStep(index, 'approver_role', e.target.value)}
                                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                                >
                                  {approverRoleOptions.map(role => (
                                    <option key={role} value={role}>{role}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Approver Name
                                </label>
                                <select
                                  value={step.approver_name}
                                  onChange={(e) => handleUpdateApprovalStep(index, 'approver_name', e.target.value)}
                                  className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                                >
                                  {approverNameOptions.map(name => (
                                    <option key={name} value={name}>{name}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="col-span-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={step.is_required}
                                    onChange={(e) => handleUpdateApprovalStep(index, 'is_required', e.target.checked)}
                                    className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                                  />
                                  <span className="text-sm text-gray-700">Required Approval</span>
                                </label>
                              </div>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={handleAddApprovalStep}
                          className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 inline-flex items-center justify-center gap-2 border border-gray-300"
                        >
                          <Plus className="w-4 h-4" />
                          Add Another Step
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Query Configuration */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Query Configuration</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      SQL Query / Data Source
                    </label>
                    <textarea
                      name="queries"
                      value={formData.queries}
                      onChange={handleInputChange}
                      rows={8}
                      placeholder="Enter SQL query or data source configuration..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f] font-mono text-sm"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Use placeholders like {'{PERIOD}'}, {'{QUARTER}'}, {'{YEAR}'} for dynamic values
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f]"
                >
                  {editingReport ? 'Update Report' : 'Create Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && viewingReport && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-10 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border-2 border-gray-300">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{viewingReport.report_name}</h2>
                <p className="text-sm text-gray-600 mt-1">Report ID: {viewingReport.id}</p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              {/* Report Information */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#2d8b5f]" />
                  Report Information
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <div className="text-sm text-gray-600">Payor</div>
                    <div className="font-medium">{viewingReport.payor}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">State</div>
                    <div className="font-medium">{viewingReport.state}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Line of Business</div>
                    <div className="font-medium">{viewingReport.lob}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Regulatory Body</div>
                    <div className="font-medium">{viewingReport.regulatory_body}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Frequency</div>
                    <div className="font-medium">{viewingReport.frequency}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Due Day</div>
                    <div className="font-medium">{viewingReport.due_day ? `Day ${viewingReport.due_day}` : 'N/A'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Submission Channel</div>
                    <div className="font-medium">{viewingReport.submission_channel}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Status</div>
                    <div>
                      {viewingReport.is_active === 1 ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-sm text-gray-600">Description</div>
                    <div className="font-medium">{viewingReport.description || 'N/A'}</div>
                  </div>
                </div>
              </div>

              {/* Report Formats & Layout Version */}
              <div className="mb-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-[#2d8b5f]" />
                      Report Formats
                    </h3>
                    <div className="flex gap-2 flex-wrap">
                      {viewingReport.report_formats.map((format, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                        >
                          {format}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#2d8b5f]" />
                      Layout Version
                    </h3>
                    <div className="px-4 py-2 bg-purple-100 text-purple-800 rounded-lg text-sm font-mono font-semibold inline-block">
                      {viewingReport.layout_version}
                    </div>
                  </div>
                </div>
              </div>

              {/* Approval Path */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-[#2d8b5f]" />
                  Approval Path
                </h3>
                {viewingReport.approval_path.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-gray-500 text-sm">No approval path defined for this report</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {viewingReport.approval_path.map((step, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-center w-10 h-10 bg-[#2d8b5f] text-white rounded-full font-semibold">
                          {step.step_order}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800">{step.step_name}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            <span className="font-medium">{step.approver_name}</span>
                            {' • '}
                            <span className="text-gray-500">{step.approver_role}</span>
                          </div>
                        </div>
                        <div>
                          {step.is_required ? (
                            <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
                              Required
                            </span>
                          ) : (
                            <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs font-semibold rounded-full">
                              Optional
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Query Configuration */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Code className="w-5 h-5 text-[#2d8b5f]" />
                  Query Configuration
                </h3>
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono">
                  {viewingReport.queries || 'No query defined'}
                </pre>
              </div>

              {/* Submission History */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#2d8b5f]" />
                  Submission History
                </h3>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Submission ID</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Period</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Due Date</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Submitted Date</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Format</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Submitted By</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {getReportSubmissions(viewingReport.id).length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-gray-500 text-sm">
                            No submission history available for this report
                          </td>
                        </tr>
                      ) : (
                        getReportSubmissions(viewingReport.id).map((submission) => (
                          <tr key={submission.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{submission.id}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{submission.period}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{submission.due_date}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{submission.submitted_date || '-'}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{submission.format_used}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{submission.submitted_by || '-'}</td>
                            <td className="px-4 py-3 text-sm">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                submission.status === 'Completed' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {submission.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Change History */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <History className="w-5 h-5 text-[#2d8b5f]" />
                  Change History
                </h3>
                <div className="space-y-3">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-medium text-gray-800">Created</div>
                      <div className="text-sm text-gray-600">{viewingReport.created_at}</div>
                    </div>
                    <div className="text-sm text-gray-600">by {viewingReport.created_by}</div>
                  </div>
                  
                  {viewingReport.updated_at !== viewingReport.created_at && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-medium text-gray-800">Last Updated</div>
                        <div className="text-sm text-gray-600">{viewingReport.updated_at}</div>
                      </div>
                      <div className="text-sm text-gray-600">by {viewingReport.updated_by}</div>
                    </div>
                  )}
                  
                  {viewingReport.deactivated_at && (
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-medium text-red-800">Deactivated</div>
                        <div className="text-sm text-red-600">{viewingReport.deactivated_at}</div>
                      </div>
                      <div className="text-sm text-red-600">by {viewingReport.deactivated_by}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submission Modal */}
      {showSubmissionModal && submittingReport && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-10 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border-2 border-gray-300">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Submit Report</h2>
                <p className="text-sm text-gray-600 mt-1">{submittingReport.report_name} ({submittingReport.id})</p>
              </div>
              <button
                onClick={() => setShowSubmissionModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmissionSubmit} className="p-6">
              {/* Report Summary */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Report Information</h3>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">Payor:</span>{' '}
                    <span className="font-medium">{submittingReport.payor}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">State:</span>{' '}
                    <span className="font-medium">{submittingReport.state}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">LOB:</span>{' '}
                    <span className="font-medium">{submittingReport.lob}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Frequency:</span>{' '}
                    <span className="font-medium">{submittingReport.frequency}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Layout Version:</span>{' '}
                    <span className="font-mono font-semibold text-purple-700">{submittingReport.layout_version}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Approval Steps:</span>{' '}
                    <span className="font-medium">{submittingReport.approval_path.length}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {/* Reporting Period */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Reporting Period *</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Period Start Date
                      </label>
                      <input
                        type="date"
                        name="period_start"
                        value={submissionFormData.period_start}
                        onChange={handleSubmissionInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Period End Date
                      </label>
                      <input
                        type="date"
                        name="period_end"
                        value={submissionFormData.period_end}
                        onChange={handleSubmissionInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>
                  </div>
                </div>

                {/* Submission Details */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Submission Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Report Format *
                      </label>
                      <select
                        name="report_format"
                        value={submissionFormData.report_format}
                        onChange={handleSubmissionInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      >
                        {submittingReport.report_formats.map(format => (
                          <option key={format} value={format}>{format}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Submission Date
                      </label>
                      <input
                        type="date"
                        name="submission_date"
                        value={submissionFormData.submission_date}
                        onChange={handleSubmissionInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>
                  </div>
                </div>

                {/* Artifact URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Artifact URL / File Path (Optional)
                  </label>
                  <input
                    type="text"
                    name="artifact_url"
                    value={submissionFormData.artifact_url}
                    onChange={handleSubmissionInputChange}
                    placeholder="https://example.com/reports/file.xlsx or /path/to/file.xlsx"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter the location of the report artifact or leave blank to add later
                  </p>
                </div>

                {/* Comments */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Comments / Notes (Optional)
                  </label>
                  <textarea
                    name="comments"
                    value={submissionFormData.comments}
                    onChange={handleSubmissionInputChange}
                    rows={4}
                    placeholder="Add any relevant comments or notes about this submission..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>

                {/* Workflow Information */}
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-blue-900 mb-1">Next Steps</h4>
                      <p className="text-sm text-blue-800">
                        This submission will be created with workflow state <strong>ANALYST_PRODUCTION</strong>.
                        You'll be redirected to the Submission Detail page where you can manage tasks,
                        review artifacts, and progress through the approval workflow.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowSubmissionModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Create Submission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}