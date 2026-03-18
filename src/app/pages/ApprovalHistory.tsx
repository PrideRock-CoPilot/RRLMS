import { useState } from 'react';
import { Search, UserCheck, CheckCircle, XCircle, Clock, Calendar, FileText, Filter, Download } from 'lucide-react';

type ApprovalRecord = {
  id: string;
  submission_id: string;
  report_name: string;
  step_name: string;
  approver_name: string;
  approver_role: string;
  approval_status: 'Approved' | 'Rejected' | 'Pending';
  comments: string;
  approved_at: string | null;
  created_at: string;
};

export function ApprovalHistory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [roleFilter, setRoleFilter] = useState<string>('All');

  // Mock approval history data
  const [approvals] = useState<ApprovalRecord[]>([
    {
      id: 'APR-001',
      submission_id: 'SUB-001',
      report_name: 'Monthly Enrollment Report',
      step_name: 'Analyst Review',
      approver_name: 'Mike Chen',
      approver_role: 'Analyst',
      approval_status: 'Approved',
      comments: 'Data validated and ready for manager review',
      approved_at: '2026-02-12 10:30:00',
      created_at: '2026-02-10 09:00:00',
    },
    {
      id: 'APR-002',
      submission_id: 'SUB-001',
      report_name: 'Monthly Enrollment Report',
      step_name: 'Manager Approval',
      approver_name: 'Sarah Johnson',
      approver_role: 'Manager',
      approval_status: 'Approved',
      comments: 'Approved for compliance review',
      approved_at: '2026-02-12 14:15:00',
      created_at: '2026-02-12 10:30:00',
    },
    {
      id: 'APR-003',
      submission_id: 'SUB-001',
      report_name: 'Monthly Enrollment Report',
      step_name: 'Compliance Review',
      approver_name: 'Emily Davis',
      approver_role: 'Compliance Officer',
      approval_status: 'Approved',
      comments: 'No compliance issues identified',
      approved_at: '2026-02-12 16:45:00',
      created_at: '2026-02-12 14:15:00',
    },
    {
      id: 'APR-004',
      submission_id: 'SUB-002',
      report_name: 'Quarterly Financial Summary',
      step_name: 'Financial Analyst Review',
      approver_name: 'John Smith',
      approver_role: 'Analyst',
      approval_status: 'Approved',
      comments: 'Financial data reconciled successfully',
      approved_at: '2026-03-14 11:00:00',
      created_at: '2026-03-13 08:00:00',
    },
    {
      id: 'APR-005',
      submission_id: 'SUB-002',
      report_name: 'Quarterly Financial Summary',
      step_name: 'CFO Approval',
      approver_name: 'Sarah Johnson',
      approver_role: 'Manager',
      approval_status: 'Approved',
      comments: 'Final approval granted',
      approved_at: '2026-03-14 15:30:00',
      created_at: '2026-03-14 11:00:00',
    },
    {
      id: 'APR-006',
      submission_id: 'SUB-003',
      report_name: 'Monthly Enrollment Report',
      step_name: 'Analyst Review',
      approver_name: 'Mike Chen',
      approver_role: 'Analyst',
      approval_status: 'Pending',
      comments: '',
      approved_at: null,
      created_at: '2026-03-15 09:00:00',
    },
    {
      id: 'APR-007',
      submission_id: 'SUB-004',
      report_name: 'Annual Compliance Review',
      step_name: 'Compliance Analyst Review',
      approver_name: 'Emily Davis',
      approver_role: 'Analyst',
      approval_status: 'Rejected',
      comments: 'Missing required documentation for Section 3.2',
      approved_at: '2026-03-10 13:20:00',
      created_at: '2026-03-08 10:00:00',
    },
    {
      id: 'APR-008',
      submission_id: 'SUB-005',
      report_name: 'Claims Analysis Report',
      step_name: 'Claims Analyst Review',
      approver_name: 'John Smith',
      approver_role: 'Analyst',
      approval_status: 'Approved',
      comments: 'Claims data verified',
      approved_at: '2026-03-16 10:15:00',
      created_at: '2026-03-16 08:30:00',
    },
    {
      id: 'APR-009',
      submission_id: 'SUB-005',
      report_name: 'Claims Analysis Report',
      step_name: 'Manager Approval',
      approver_name: 'Mike Chen',
      approver_role: 'Manager',
      approval_status: 'Pending',
      comments: '',
      approved_at: null,
      created_at: '2026-03-16 10:15:00',
    },
  ]);

  // Filter approvals
  const filteredApprovals = approvals.filter(approval => {
    const matchesSearch =
      approval.submission_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      approval.report_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      approval.approver_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      approval.step_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || approval.approval_status === statusFilter;
    const matchesRole = roleFilter === 'All' || approval.approver_role === roleFilter;
    
    return matchesSearch && matchesStatus && matchesRole;
  });

  // Statistics
  const totalApprovals = approvals.length;
  const approvedCount = approvals.filter(a => a.approval_status === 'Approved').length;
  const pendingCount = approvals.filter(a => a.approval_status === 'Pending').length;
  const rejectedCount = approvals.filter(a => a.approval_status === 'Rejected').length;

  const statusOptions = ['All', 'Approved', 'Pending', 'Rejected'];
  const roleOptions = ['All', 'Analyst', 'Manager', 'Compliance Officer', 'Legal Counsel', 'Executive'];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'Rejected':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'Pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleExport = () => {
    alert('Export functionality would download approval history as CSV/Excel');
  };

  return (
    <div className="p-6 bg-[#e8f5f0] min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Approval History</h1>
        <p className="text-gray-600">Complete audit trail of all approval actions across submissions</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Approvals</div>
          <div className="text-2xl font-bold text-gray-800">{totalApprovals}</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Approved</div>
          <div className="text-2xl font-bold text-green-600">{approvedCount}</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Pending</div>
          <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Rejected</div>
          <div className="text-2xl font-bold text-red-600">{rejectedCount}</div>
        </div>
      </div>

      {/* Filters and Actions Bar */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex justify-between items-center gap-4">
          <div className="flex-1 flex gap-4 items-center">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by submission, report, or approver..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              >
                {statusOptions.map(option => (
                  <option key={option} value={option}>Status: {option}</option>
                ))}
              </select>
            </div>

            {/* Role Filter */}
            <div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              >
                {roleOptions.map(option => (
                  <option key={option} value={option}>Role: {option}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Export Button */}
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Approvals Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Approval ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submission
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Report Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Step Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Approver
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date/Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Comments
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredApprovals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                    No approval records found. {searchTerm && 'Try a different search term or adjust filters.'}
                  </td>
                </tr>
              ) : (
                filteredApprovals.map((approval) => (
                  <tr key={approval.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {approval.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-medium">
                      {approval.submission_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        {approval.report_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {approval.step_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-gray-400" />
                        <div>
                          <div className="font-medium">{approval.approver_name}</div>
                          <div className="text-xs text-gray-500">{approval.approver_role}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(approval.approval_status)}
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(approval.approval_status)}`}>
                          {approval.approval_status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <div>
                          <div>{approval.approved_at || approval.created_at}</div>
                          <div className="text-xs text-gray-500">
                            {approval.approval_status === 'Pending' ? 'Created' : 'Actioned'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="max-w-xs truncate" title={approval.comments}>
                        {approval.comments || '-'}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-4 text-sm text-gray-600 text-center">
        Showing {filteredApprovals.length} of {totalApprovals} approval records
      </div>
    </div>
  );
}
