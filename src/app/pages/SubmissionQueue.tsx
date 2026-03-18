import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Search, Filter, Calendar, FileText, AlertCircle, CheckCircle, Clock, XCircle, Eye, Download, RotateCcw } from 'lucide-react';

type Submission = {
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
  risk_level: 'OVERDUE' | 'AT_RISK' | 'NORMAL' | 'COMPLETED';
  days_until_due: number;
  created_at: string;
  updated_at: string;
};

export function SubmissionQueue() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get report_definition_id from URL if present (from Report Catalog link)
  const reportIdFromUrl = searchParams.get('report_definition_id');
  
  const [submissions, setSubmissions] = useState<Submission[]>([
    {
      id: '1',
      submission_id: 'SUB-2026-001',
      report_id: 'RPT-001',
      report_name: 'Monthly Enrollment Report',
      payor: 'Medicaid',
      state: 'MN',
      lob: 'Individual',
      regulatory_body: 'SEC',
      frequency: 'Monthly',
      period_start: '2026-01-01',
      period_end: '2026-01-31',
      workflow_state: 'ANALYST_PRODUCTION',
      internal_data_ready: '2026-02-05',
      idd: '2026-02-10',
      due_to_plan: '2026-02-12',
      due_to_state: '2026-02-15',
      submitted_date: null,
      assigned_analyst: 'Mike Chen',
      risk_level: 'NORMAL',
      days_until_due: 8,
      created_at: '2026-01-15',
      updated_at: '2026-02-07',
    },
    {
      id: '2',
      submission_id: 'SUB-2026-002',
      report_id: 'RPT-001',
      report_name: 'Monthly Enrollment Report',
      payor: 'Medicaid',
      state: 'MN',
      lob: 'Individual',
      regulatory_body: 'SEC',
      frequency: 'Monthly',
      period_start: '2026-02-01',
      period_end: '2026-02-28',
      workflow_state: 'REGULATORY_REVIEW',
      internal_data_ready: '2026-03-05',
      idd: '2026-03-10',
      due_to_plan: '2026-03-12',
      due_to_state: '2026-03-15',
      submitted_date: null,
      assigned_analyst: 'Emily Davis',
      risk_level: 'NORMAL',
      days_until_due: 35,
      created_at: '2026-02-01',
      updated_at: '2026-03-08',
    },
    {
      id: '3',
      submission_id: 'SUB-2026-003',
      report_id: 'RPT-001',
      report_name: 'Monthly Enrollment Report',
      payor: 'Medicaid',
      state: 'MN',
      lob: 'Individual',
      regulatory_body: 'SEC',
      frequency: 'Monthly',
      period_start: '2026-03-01',
      period_end: '2026-03-31',
      workflow_state: 'BUSINESS_OWNER_REVIEW',
      internal_data_ready: '2026-04-05',
      idd: '2026-04-10',
      due_to_plan: '2026-04-12',
      due_to_state: '2026-04-15',
      submitted_date: null,
      assigned_analyst: 'John Smith',
      risk_level: 'AT_RISK',
      days_until_due: 3,
      created_at: '2026-03-01',
      updated_at: '2026-04-12',
    },
    {
      id: '4',
      submission_id: 'SUB-2026-004',
      report_id: 'RPT-002',
      report_name: 'Quarterly Financial Summary',
      payor: 'Medicare',
      state: 'TX',
      lob: 'Group',
      regulatory_body: 'FINRA',
      frequency: 'Quarterly',
      period_start: '2026-01-01',
      period_end: '2026-03-31',
      workflow_state: 'SUBMITTED',
      internal_data_ready: '2026-04-10',
      idd: '2026-04-20',
      due_to_plan: '2026-04-25',
      due_to_state: '2026-04-30',
      submitted_date: '2026-04-28',
      assigned_analyst: 'Sarah Johnson',
      risk_level: 'COMPLETED',
      days_until_due: -2,
      created_at: '2026-01-01',
      updated_at: '2026-04-28',
    },
    {
      id: '5',
      submission_id: 'SUB-2026-005',
      report_id: 'RPT-003',
      report_name: 'Annual Compliance Review',
      payor: 'Exchange',
      state: 'CA',
      lob: 'Large Group',
      regulatory_body: 'CFTC',
      frequency: 'Annually',
      period_start: '2025-01-01',
      period_end: '2025-12-31',
      workflow_state: 'ANALYST_PRODUCTION',
      internal_data_ready: '2026-01-20',
      idd: '2026-01-25',
      due_to_plan: '2026-01-28',
      due_to_state: '2026-01-31',
      submitted_date: null,
      assigned_analyst: 'Mike Chen',
      risk_level: 'OVERDUE',
      days_until_due: -48,
      created_at: '2025-12-01',
      updated_at: '2026-01-31',
    },
    {
      id: '6',
      submission_id: 'SUB-2026-006',
      report_id: 'RPT-004',
      report_name: 'Claims Analysis Report',
      payor: 'Medicaid',
      state: 'NY',
      lob: 'Individual',
      regulatory_body: 'OCC',
      frequency: 'Monthly',
      period_start: '2026-01-01',
      period_end: '2026-01-31',
      workflow_state: 'SUBMITTED',
      internal_data_ready: '2026-02-03',
      idd: '2026-02-07',
      due_to_plan: '2026-02-08',
      due_to_state: '2026-02-10',
      submitted_date: '2026-02-09',
      assigned_analyst: 'Emily Davis',
      risk_level: 'COMPLETED',
      days_until_due: -28,
      created_at: '2026-01-01',
      updated_at: '2026-02-09',
    },
    {
      id: '7',
      submission_id: 'SUB-2026-007',
      report_id: 'RPT-004',
      report_name: 'Claims Analysis Report',
      payor: 'Medicaid',
      state: 'NY',
      lob: 'Individual',
      regulatory_body: 'OCC',
      frequency: 'Monthly',
      period_start: '2026-02-01',
      period_end: '2026-02-28',
      workflow_state: 'REGULATORY_REVIEW',
      internal_data_ready: '2026-03-03',
      idd: '2026-03-07',
      due_to_plan: '2026-03-08',
      due_to_state: '2026-03-10',
      submitted_date: null,
      assigned_analyst: 'John Smith',
      risk_level: 'NORMAL',
      days_until_due: 22,
      created_at: '2026-02-01',
      updated_at: '2026-03-05',
    },
    {
      id: '8',
      submission_id: 'SUB-2026-008',
      report_id: 'RPT-002',
      report_name: 'Quarterly Financial Summary',
      payor: 'Medicare',
      state: 'TX',
      lob: 'Group',
      regulatory_body: 'FINRA',
      frequency: 'Quarterly',
      period_start: '2026-04-01',
      period_end: '2026-06-30',
      workflow_state: 'ANALYST_PRODUCTION',
      internal_data_ready: '2026-07-10',
      idd: '2026-07-20',
      due_to_plan: '2026-07-25',
      due_to_state: '2026-07-30',
      submitted_date: null,
      assigned_analyst: 'Sarah Johnson',
      risk_level: 'NORMAL',
      days_until_due: 132,
      created_at: '2026-04-01',
      updated_at: '2026-04-01',
    },
  ]);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReportId, setSelectedReportId] = useState<string>(reportIdFromUrl || '');
  const [selectedPayor, setSelectedPayor] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedLob, setSelectedLob] = useState('');
  const [selectedWorkflowState, setSelectedWorkflowState] = useState('');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Update filter when URL changes
  useEffect(() => {
    if (reportIdFromUrl) {
      setSelectedReportId(reportIdFromUrl);
      setShowFilters(true); // Auto-expand filters when coming from Report Catalog
    }
  }, [reportIdFromUrl]);

  // Clear URL parameter when filter is cleared
  const handleReportFilterChange = (value: string) => {
    setSelectedReportId(value);
    if (!value) {
      searchParams.delete('report_definition_id');
      setSearchParams(searchParams);
    }
  };

  // Get unique options for filters
  const uniqueReports = Array.from(new Set(submissions.map(s => ({ id: s.report_id, name: s.report_name }))
    .map(r => JSON.stringify(r))))
    .map(str => JSON.parse(str));
  const uniquePayors = Array.from(new Set(submissions.map(s => s.payor)));
  const uniqueStates = Array.from(new Set(submissions.map(s => s.state)));
  const uniqueLobs = Array.from(new Set(submissions.map(s => s.lob)));
  const uniqueWorkflowStates = [
    'ANALYST_PRODUCTION',
    'REGULATORY_REVIEW',
    'BUSINESS_OWNER_REVIEW',
    'PLAN_APPROVAL',
    'SUBMITTED',
    'CLOSED'
  ];

  // Filter submissions
  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = 
      searchTerm === '' ||
      sub.submission_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.report_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.assigned_analyst.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesReport = selectedReportId === '' || sub.report_id === selectedReportId;
    const matchesPayor = selectedPayor === '' || sub.payor === selectedPayor;
    const matchesState = selectedState === '' || sub.state === selectedState;
    const matchesLob = selectedLob === '' || sub.lob === selectedLob;
    const matchesWorkflowState = selectedWorkflowState === '' || sub.workflow_state === selectedWorkflowState;
    const matchesRiskLevel = selectedRiskLevel === '' || sub.risk_level === selectedRiskLevel;

    return matchesSearch && matchesReport && matchesPayor && matchesState && 
           matchesLob && matchesWorkflowState && matchesRiskLevel;
  });

  // Calculate stats
  const totalSubmissions = filteredSubmissions.length;
  const overdueCount = filteredSubmissions.filter(s => s.risk_level === 'OVERDUE').length;
  const atRiskCount = filteredSubmissions.filter(s => s.risk_level === 'AT_RISK').length;
  const completedCount = filteredSubmissions.filter(s => s.risk_level === 'COMPLETED').length;
  const activeCount = filteredSubmissions.filter(s => s.workflow_state !== 'SUBMITTED' && s.workflow_state !== 'CLOSED').length;

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedReportId('');
    setSelectedPayor('');
    setSelectedState('');
    setSelectedLob('');
    setSelectedWorkflowState('');
    setSelectedRiskLevel('');
    searchParams.delete('report_definition_id');
    setSearchParams(searchParams);
  };

  const getWorkflowStateIcon = (state: string) => {
    switch (state) {
      case 'ANALYST_PRODUCTION': return <FileText className="w-4 h-4" />;
      case 'REGULATORY_REVIEW': return <Eye className="w-4 h-4" />;
      case 'BUSINESS_OWNER_REVIEW': return <CheckCircle className="w-4 h-4" />;
      case 'PLAN_APPROVAL': return <CheckCircle className="w-4 h-4" />;
      case 'SUBMITTED': return <CheckCircle className="w-4 h-4" />;
      case 'CLOSED': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getWorkflowStateColor = (state: string) => {
    switch (state) {
      case 'ANALYST_PRODUCTION': return 'bg-blue-100 text-blue-800';
      case 'REGULATORY_REVIEW': return 'bg-purple-100 text-purple-800';
      case 'BUSINESS_OWNER_REVIEW': return 'bg-yellow-100 text-yellow-800';
      case 'PLAN_APPROVAL': return 'bg-orange-100 text-orange-800';
      case 'SUBMITTED': return 'bg-green-100 text-green-800';
      case 'CLOSED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskBadge = (risk: string, daysUntilDue: number) => {
    switch (risk) {
      case 'OVERDUE':
        return (
          <div className="flex items-center gap-1">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
              Overdue ({Math.abs(daysUntilDue)}d)
            </span>
          </div>
        );
      case 'AT_RISK':
        return (
          <div className="flex items-center gap-1">
            <AlertCircle className="w-4 h-4 text-orange-600" />
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800">
              At Risk ({daysUntilDue}d)
            </span>
          </div>
        );
      case 'COMPLETED':
        return (
          <div className="flex items-center gap-1">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
              Completed
            </span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-gray-600" />
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
              Normal ({daysUntilDue}d)
            </span>
          </div>
        );
    }
  };

  const activeFiltersCount = [
    selectedReportId,
    selectedPayor,
    selectedState,
    selectedLob,
    selectedWorkflowState,
    selectedRiskLevel
  ].filter(f => f !== '').length;

  return (
    <div className="p-6 bg-[#e8f5f0] min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Submission Queue</h1>
        <p className="text-gray-600">Track and manage regulatory submission instances</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Submissions</div>
          <div className="text-2xl font-bold text-gray-800">{totalSubmissions}</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Active</div>
          <div className="text-2xl font-bold text-blue-600">{activeCount}</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Overdue</div>
          <div className="text-2xl font-bold text-red-600">{overdueCount}</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">At Risk</div>
          <div className="text-2xl font-bold text-orange-600">{atRiskCount}</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Completed</div>
          <div className="text-2xl font-bold text-green-600">{completedCount}</div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex justify-between items-center gap-4 mb-4">
          <div className="flex-1 flex gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by ID, report name, or analyst..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-md flex items-center gap-2 ${
                showFilters || activeFiltersCount > 0
                  ? 'bg-[#2d8b5f] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Filter className="w-4 h-4" />
              Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
            </button>

            {activeFiltersCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Clear All
              </button>
            )}
          </div>

          {/* Export Button */}
          <button className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            {/* Report Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Report
              </label>
              <select
                value={selectedReportId}
                onChange={(e) => handleReportFilterChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              >
                <option value="">All Reports</option>
                {uniqueReports.map(report => (
                  <option key={report.id} value={report.id}>
                    {report.id} - {report.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Payor Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payor
              </label>
              <select
                value={selectedPayor}
                onChange={(e) => setSelectedPayor(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              >
                <option value="">All Payors</option>
                {uniquePayors.map(payor => (
                  <option key={payor} value={payor}>{payor}</option>
                ))}
              </select>
            </div>

            {/* State Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                State
              </label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              >
                <option value="">All States</option>
                {uniqueStates.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            {/* LOB Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Line of Business
              </label>
              <select
                value={selectedLob}
                onChange={(e) => setSelectedLob(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              >
                <option value="">All LOBs</option>
                {uniqueLobs.map(lob => (
                  <option key={lob} value={lob}>{lob}</option>
                ))}
              </select>
            </div>

            {/* Workflow State Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Workflow State
              </label>
              <select
                value={selectedWorkflowState}
                onChange={(e) => setSelectedWorkflowState(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              >
                <option value="">All States</option>
                {uniqueWorkflowStates.map(state => (
                  <option key={state} value={state}>{state.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>

            {/* Risk Level Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Risk Level
              </label>
              <select
                value={selectedRiskLevel}
                onChange={(e) => setSelectedRiskLevel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              >
                <option value="">All Risk Levels</option>
                <option value="OVERDUE">Overdue</option>
                <option value="AT_RISK">At Risk</option>
                <option value="NORMAL">Normal</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Submissions Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submission ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Report
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Workflow State
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Key Dates
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned Analyst
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                    No submissions found. Try adjusting your filters.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((submission) => (
                  <tr
                    key={submission.id}
                    className={`hover:bg-gray-50 ${
                      submission.risk_level === 'OVERDUE' ? 'bg-red-50' : ''
                    }`}
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {submission.submission_id}
                      </div>
                      <div className="text-xs text-gray-500">{submission.report_id}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {submission.report_name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {submission.payor} • {submission.state} • {submission.lob}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{submission.period_start}</div>
                      <div className="text-xs text-gray-500">to {submission.period_end}</div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full flex items-center gap-1 w-fit ${getWorkflowStateColor(submission.workflow_state)}`}>
                        {getWorkflowStateIcon(submission.workflow_state)}
                        {submission.workflow_state.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 w-20">IDD:</span>
                          <span className="font-medium">{submission.idd}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 w-20">Due to State:</span>
                          <span className="font-medium">{submission.due_to_state}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                      {submission.assigned_analyst}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {getRiskBadge(submission.risk_level, submission.days_until_due)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-right">
                      <Link
                        to={`/submission/${submission.id}`}
                        className="px-3 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 inline-flex items-center gap-1.5 text-xs font-medium"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination placeholder */}
        {filteredSubmissions.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{filteredSubmissions.length}</span> of{' '}
              <span className="font-medium">{submissions.length}</span> submissions
            </div>
            <div className="text-sm text-gray-500">
              Pagination coming soon
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
