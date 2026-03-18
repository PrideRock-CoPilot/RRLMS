import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Download, FileText, TrendingUp, AlertTriangle, Building2, PieChart as PieChartIcon, SlidersHorizontal } from 'lucide-react';

type ReportType = 'submission-status' | 'compliance-performance' | 'monthly-trend' | 'risk-metrics' | 'regulatory-body';

type Filters = {
  dateRange: string;
  payor: string[];
  state: string[];
  lob: string[];
  status: string[];
  regulatoryBody: string[];
};

export function Reports() {
  const [selectedReport, setSelectedReport] = useState<ReportType>('submission-status');
  const [showFilters, setShowFilters] = useState(true);
  
  const [filters, setFilters] = useState<Filters>({
    dateRange: 'last-6-months',
    payor: [],
    state: [],
    lob: [],
    status: [],
    regulatoryBody: [],
  });

  // Filter options
  const filterOptions = {
    dateRanges: [
      { value: 'last-month', label: 'Last Month' },
      { value: 'last-3-months', label: 'Last 3 Months' },
      { value: 'last-6-months', label: 'Last 6 Months' },
      { value: 'last-year', label: 'Last Year' },
      { value: 'ytd', label: 'Year to Date' },
      { value: 'custom', label: 'Custom Range' },
    ],
    payors: ['Medicaid', 'Medicare', 'Exchange'],
    states: ['MN', 'TX', 'CA', 'NY', 'FL'],
    lobs: ['Individual', 'Group', 'Large Group'],
    statuses: ['Upcoming Due', 'Overdue', 'Open', 'Completed'],
    regulatoryBodies: ['SEC', 'FINRA', 'CFTC', 'OCC', 'FDIC'],
  };

  const toggleFilter = (filterType: keyof Omit<Filters, 'dateRange'>, value: string) => {
    setFilters(prev => {
      const currentValues = prev[filterType];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      return { ...prev, [filterType]: newValues };
    });
  };

  const clearAllFilters = () => {
    setFilters({
      dateRange: 'last-6-months',
      payor: [],
      state: [],
      lob: [],
      status: [],
      regulatoryBody: [],
    });
  };

  const getActiveFilterCount = () => {
    return Object.entries(filters).reduce((count, [key, value]) => {
      if (key === 'dateRange') return count;
      return count + (Array.isArray(value) ? value.length : 0);
    }, 0);
  };

  // Report definitions
  const reports = [
    { id: 'submission-status' as ReportType, name: 'Submission Status Overview', icon: PieChartIcon },
    { id: 'compliance-performance' as ReportType, name: 'Compliance Performance', icon: TrendingUp },
    { id: 'monthly-trend' as ReportType, name: '6-Month Submission Trend', icon: FileText },
    { id: 'risk-metrics' as ReportType, name: 'Risk Metrics', icon: AlertTriangle },
    { id: 'regulatory-body' as ReportType, name: 'Submissions by Regulatory Body', icon: Building2 },
  ];

  // Mock data with filter attributes
  const allSubmissions = [
    { id: 1, status: 'Upcoming Due', payor: 'Medicaid', state: 'MN', lob: 'Individual', regulatoryBody: 'SEC', month: 'Mar', onTime: false },
    { id: 2, status: 'Overdue', payor: 'Medicare', state: 'TX', lob: 'Group', regulatoryBody: 'FINRA', month: 'Mar', onTime: false },
    { id: 3, status: 'Open', payor: 'Exchange', state: 'CA', lob: 'Large Group', regulatoryBody: 'CFTC', month: 'Mar', onTime: true },
    { id: 4, status: 'Open', payor: 'Medicaid', state: 'NY', lob: 'Individual', regulatoryBody: 'SEC', month: 'Feb', onTime: true },
    { id: 5, status: 'Open', payor: 'Medicare', state: 'FL', lob: 'Group', regulatoryBody: 'OCC', month: 'Feb', onTime: true },
    { id: 6, status: 'Open', payor: 'Exchange', state: 'MN', lob: 'Large Group', regulatoryBody: 'FDIC', month: 'Feb', onTime: true },
    { id: 7, status: 'Open', payor: 'Medicaid', state: 'TX', lob: 'Individual', regulatoryBody: 'SEC', month: 'Feb', onTime: true },
    { id: 8, status: 'Open', payor: 'Medicare', state: 'CA', lob: 'Group', regulatoryBody: 'FINRA', month: 'Jan', onTime: true },
    { id: 9, status: 'Open', payor: 'Exchange', state: 'NY', lob: 'Large Group', regulatoryBody: 'CFTC', month: 'Jan', onTime: true },
    { id: 10, status: 'Open', payor: 'Medicaid', state: 'FL', lob: 'Individual', regulatoryBody: 'OCC', month: 'Jan', onTime: true },
    { id: 11, status: 'Open', payor: 'Medicare', state: 'MN', lob: 'Group', regulatoryBody: 'SEC', month: 'Jan', onTime: true },
    { id: 12, status: 'Completed', payor: 'Exchange', state: 'TX', lob: 'Large Group', regulatoryBody: 'FINRA', month: 'Jan', onTime: true },
    { id: 13, status: 'Completed', payor: 'Medicaid', state: 'CA', lob: 'Individual', regulatoryBody: 'SEC', month: 'Jan', onTime: true },
    { id: 14, status: 'Completed', payor: 'Medicare', state: 'NY', lob: 'Group', regulatoryBody: 'CFTC', month: 'Dec', onTime: true },
    { id: 15, status: 'Completed', payor: 'Exchange', state: 'FL', lob: 'Large Group', regulatoryBody: 'OCC', month: 'Dec', onTime: true },
    { id: 16, status: 'Completed', payor: 'Medicaid', state: 'MN', lob: 'Individual', regulatoryBody: 'FDIC', month: 'Dec', onTime: true },
    { id: 17, status: 'Completed', payor: 'Medicare', state: 'TX', lob: 'Group', regulatoryBody: 'SEC', month: 'Dec', onTime: false },
    { id: 18, status: 'Completed', payor: 'Exchange', state: 'CA', lob: 'Large Group', regulatoryBody: 'FINRA', month: 'Nov', onTime: true },
    { id: 19, status: 'Completed', payor: 'Medicaid', state: 'NY', lob: 'Individual', regulatoryBody: 'CFTC', month: 'Nov', onTime: true },
    { id: 20, status: 'Completed', payor: 'Medicare', state: 'FL', lob: 'Group', regulatoryBody: 'OCC', month: 'Nov', onTime: true },
    { id: 21, status: 'Completed', payor: 'Exchange', state: 'MN', lob: 'Large Group', regulatoryBody: 'FDIC', month: 'Nov', onTime: true },
    { id: 22, status: 'Completed', payor: 'Medicaid', state: 'TX', lob: 'Individual', regulatoryBody: 'SEC', month: 'Nov', onTime: false },
    { id: 23, status: 'Completed', payor: 'Medicare', state: 'CA', lob: 'Group', regulatoryBody: 'FINRA', month: 'Oct', onTime: true },
  ];

  // Filter submissions based on selected filters
  const filterSubmissions = (submissions: typeof allSubmissions) => {
    return submissions.filter(sub => {
      // Payor filter
      if (filters.payor.length > 0 && !filters.payor.includes(sub.payor)) {
        return false;
      }
      // State filter
      if (filters.state.length > 0 && !filters.state.includes(sub.state)) {
        return false;
      }
      // LOB filter
      if (filters.lob.length > 0 && !filters.lob.includes(sub.lob)) {
        return false;
      }
      // Status filter
      if (filters.status.length > 0 && !filters.status.includes(sub.status)) {
        return false;
      }
      // Regulatory Body filter
      if (filters.regulatoryBody.length > 0 && !filters.regulatoryBody.includes(sub.regulatoryBody)) {
        return false;
      }
      return true;
    });
  };

  // Get filtered submissions
  const filteredSubmissions = filterSubmissions(allSubmissions);

  // Submission Status Overview data - dynamically calculated from filtered data
  const submissionStatusData = [
    { 
      id: 'upcoming', 
      name: 'Upcoming Due', 
      value: filteredSubmissions.filter(s => s.status === 'Upcoming Due').length, 
      color: '#fbbf24' 
    },
    { 
      id: 'overdue', 
      name: 'Overdue', 
      value: filteredSubmissions.filter(s => s.status === 'Overdue').length, 
      color: '#ef4444' 
    },
    { 
      id: 'open', 
      name: 'Total Open', 
      value: filteredSubmissions.filter(s => s.status === 'Open').length, 
      color: '#3b82f6' 
    },
    { 
      id: 'completed', 
      name: 'Completed', 
      value: filteredSubmissions.filter(s => s.status === 'Completed').length, 
      color: '#10b981' 
    },
  ];

  // Compliance Performance data - dynamically calculated
  const completedSubmissions = filteredSubmissions.filter(s => s.status === 'Completed');
  const complianceData = [
    { id: 'ontime', name: 'On-Time', value: completedSubmissions.filter(s => s.onTime).length },
    { id: 'late', name: 'Late', value: completedSubmissions.filter(s => !s.onTime).length },
    { id: 'rejections', name: 'Rejections', value: 0 },
    { id: 'resubmissions', name: 'Resubmissions', value: 0 },
  ];

  // Monthly submission trend - dynamically calculated
  const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const monthlyTrendData = months.map(month => {
    const monthSubmissions = filteredSubmissions.filter(s => s.month === month);
    return {
      id: month.toLowerCase(),
      month,
      submitted: monthSubmissions.length,
      onTime: monthSubmissions.filter(s => s.onTime).length,
      late: monthSubmissions.filter(s => !s.onTime).length,
    };
  });

  // Risk metrics data - dynamically calculated
  const riskMetricsData = [
    { id: 'overdue-sub', category: 'Overdue Submissions', count: filteredSubmissions.filter(s => s.status === 'Overdue').length },
    { id: 'overdue-task', category: 'Overdue Tasks', count: 0 },
    { id: 'failed-dec', category: 'Failed Decisions', count: 0 },
    { id: 'open-sanc', category: 'Open Sanctions', count: 0 },
  ];

  // Regulatory body breakdown - dynamically calculated
  const regulatoryBodies = ['SEC', 'FINRA', 'CFTC', 'OCC', 'FDIC'];
  const colors = ['#2d8b5f', '#3d9b6f', '#4dab7f', '#5dbb8f', '#6dcb9f'];
  const regulatoryBodyData = regulatoryBodies.map((body, index) => ({
    id: body.toLowerCase(),
    name: body,
    submissions: filteredSubmissions.filter(s => s.regulatoryBody === body).length,
    color: colors[index],
  }));

  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    const reportName = reports.find(r => r.id === selectedReport)?.name || 'Report';
    console.log(`Exporting ${reportName} as ${format.toUpperCase()}`);
    // In production, this would trigger actual export functionality
    alert(`Exporting "${reportName}" as ${format.toUpperCase()}\n\nThis would download the report in your selected format.`);
  };

  const renderReport = () => {
    switch (selectedReport) {
      case 'submission-status':
        return (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">Submission Status Overview</h3>
                <p className="text-sm text-gray-600 mt-1">Current status distribution of all regulatory submissions</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExport('pdf')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  PDF
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Excel
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  CSV
                </button>
              </div>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={submissionStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {submissionStatusData.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-6 grid grid-cols-4 gap-4">
                {submissionStatusData.map((item) => (
                  <div key={item.id} className="text-center p-3 bg-gray-50 rounded">
                    <div className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</div>
                    <div className="text-sm text-gray-600 mt-1">{item.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'compliance-performance':
        return (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">Compliance Performance</h3>
                <p className="text-sm text-gray-600 mt-1">Performance metrics for regulatory compliance</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExport('pdf')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  PDF
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Excel
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  CSV
                </button>
              </div>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={complianceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#2d8b5f" />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-6 grid grid-cols-4 gap-4">
                {complianceData.map((item) => (
                  <div key={item.id} className="text-center p-3 bg-gray-50 rounded">
                    <div className="text-2xl font-bold text-[#2d8b5f]">{item.value}</div>
                    <div className="text-sm text-gray-600 mt-1">{item.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'monthly-trend':
        return (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">6-Month Submission Trend</h3>
                <p className="text-sm text-gray-600 mt-1">Historical submission trends over the past 6 months</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExport('pdf')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  PDF
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Excel
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  CSV
                </button>
              </div>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="submitted" stroke="#2d8b5f" strokeWidth={2} name="Total Submitted" />
                  <Line type="monotone" dataKey="onTime" stroke="#10b981" strokeWidth={2} name="On-Time" />
                  <Line type="monotone" dataKey="late" stroke="#ef4444" strokeWidth={2} name="Late" />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-6">
                <div className="bg-gray-50 rounded p-4">
                  <h4 className="font-semibold text-gray-800 mb-3">Summary Statistics</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Total Submitted</div>
                      <div className="text-xl font-bold text-[#2d8b5f]">
                        {monthlyTrendData.reduce((sum, item) => sum + item.submitted, 0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">On-Time Rate</div>
                      <div className="text-xl font-bold text-green-600">
                        {Math.round((monthlyTrendData.reduce((sum, item) => sum + item.onTime, 0) / 
                          monthlyTrendData.reduce((sum, item) => sum + item.submitted, 0)) * 100)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Late Submissions</div>
                      <div className="text-xl font-bold text-red-600">
                        {monthlyTrendData.reduce((sum, item) => sum + item.late, 0)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'risk-metrics':
        return (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">Risk Metrics</h3>
                <p className="text-sm text-gray-600 mt-1">Current risk indicators and compliance issues</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExport('pdf')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  PDF
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Excel
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  CSV
                </button>
              </div>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={riskMetricsData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="category" type="category" width={150} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-6">
                <div className="bg-red-50 border border-red-200 rounded p-4">
                  <h4 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    High Risk Areas
                  </h4>
                  <div className="space-y-2">
                    {riskMetricsData
                      .filter(item => item.count > 0)
                      .sort((a, b) => b.count - a.count)
                      .map((item) => (
                        <div key={item.id} className="flex justify-between items-center">
                          <span className="text-sm text-gray-700">{item.category}</span>
                          <span className="px-2 py-1 bg-red-200 text-red-800 rounded text-xs font-semibold">
                            {item.count} {item.count === 1 ? 'item' : 'items'}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'regulatory-body':
        return (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">Submissions by Regulatory Body</h3>
                <p className="text-sm text-gray-600 mt-1">Distribution of submissions across regulatory bodies</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExport('pdf')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  PDF
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Excel
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  className="px-3 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  CSV
                </button>
              </div>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={regulatoryBodyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="submissions" fill="#2d8b5f">
                    {regulatoryBodyData.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-6">
                <div className="bg-gray-50 rounded p-4">
                  <h4 className="font-semibold text-gray-800 mb-3">Regulatory Body Breakdown</h4>
                  <div className="space-y-3">
                    {regulatoryBodyData.map((body) => (
                      <div key={body.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 rounded" style={{ backgroundColor: body.color }}></div>
                          <span className="text-sm font-medium text-gray-700">{body.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-600">{body.submissions} submissions</span>
                          <span className="text-sm text-gray-500">
                            {Math.round((body.submissions / regulatoryBodyData.reduce((sum, b) => sum + b.submissions, 0)) * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen">
      {/* Left Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Reports</h2>
          <p className="text-sm text-gray-600 mt-1">Select a report to view</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-1">
            {reports.map((report) => {
              const Icon = report.icon;
              return (
                <button
                  key={report.id}
                  onClick={() => setSelectedReport(report.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                    selectedReport === report.id
                      ? 'bg-[#2d8b5f] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm font-medium">{report.name}</span>
                </button>
              );
            })}
          </div>
        </nav>
        <div className="p-4 border-t border-gray-200">
          <div className="bg-gray-50 rounded p-3">
            <p className="text-xs text-gray-600">
              Authenticated as <span className="text-[#2d8b5f] font-medium">admin-1 (ADMIN)</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-[#e8f5f0]">
        <div className="p-6">
          {/* Filter Toggle Button */}
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded text-sm flex items-center gap-2 transition-colors ${
                showFilters 
                  ? 'bg-[#2d8b5f] text-white hover:bg-[#3d9b6f]' 
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
              {getActiveFilterCount() > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-white text-[#2d8b5f] rounded-full text-xs font-semibold">
                  {getActiveFilterCount()}
                </span>
              )}
            </button>
          </div>

          {renderReport()}
        </div>
      </div>

      {/* Right Sidebar - Filters */}
      {showFilters && (
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
              <button
                onClick={clearAllFilters}
                className="text-sm text-[#2d8b5f] hover:text-[#3d9b6f] font-medium"
              >
                Clear All
              </button>
            </div>
            {getActiveFilterCount() > 0 && (
              <p className="text-xs text-gray-600 mt-1">
                {getActiveFilterCount()} filter{getActiveFilterCount() > 1 ? 's' : ''} active
              </p>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Date Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <select
                value={filters.dateRange}
                onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f] text-sm"
              >
                {filterOptions.dateRanges.map(range => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>
            </div>

            {/* Payor Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payor</label>
              <div className="space-y-2">
                {filterOptions.payors.map(payor => (
                  <label key={payor} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.payor.includes(payor)}
                      onChange={() => toggleFilter('payor', payor)}
                      className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                    />
                    <span className="ml-2 text-sm text-gray-700">{payor}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* State Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
              <div className="space-y-2">
                {filterOptions.states.map(state => (
                  <label key={state} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.state.includes(state)}
                      onChange={() => toggleFilter('state', state)}
                      className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                    />
                    <span className="ml-2 text-sm text-gray-700">{state}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* LOB Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Line of Business</label>
              <div className="space-y-2">
                {filterOptions.lobs.map(lob => (
                  <label key={lob} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.lob.includes(lob)}
                      onChange={() => toggleFilter('lob', lob)}
                      className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                    />
                    <span className="ml-2 text-sm text-gray-700">{lob}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <div className="space-y-2">
                {filterOptions.statuses.map(status => (
                  <label key={status} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.status.includes(status)}
                      onChange={() => toggleFilter('status', status)}
                      className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                    />
                    <span className="ml-2 text-sm text-gray-700">{status}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Regulatory Body Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Regulatory Body</label>
              <div className="space-y-2">
                {filterOptions.regulatoryBodies.map(body => (
                  <label key={body} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.regulatoryBody.includes(body)}
                      onChange={() => toggleFilter('regulatoryBody', body)}
                      className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                    />
                    <span className="ml-2 text-sm text-gray-700">{body}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Active Filters Summary */}
          {getActiveFilterCount() > 0 && (
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <h4 className="text-sm font-semibold text-gray-800 mb-3">Active Filters</h4>
              <div className="space-y-2">
                {filters.payor.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Payor</div>
                    <div className="flex flex-wrap gap-1">
                      {filters.payor.map(p => (
                        <span key={p} className="px-2 py-1 bg-[#2d8b5f] text-white rounded text-xs">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {filters.state.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-600 mb-1">State</div>
                    <div className="flex flex-wrap gap-1">
                      {filters.state.map(s => (
                        <span key={s} className="px-2 py-1 bg-[#2d8b5f] text-white rounded text-xs">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {filters.lob.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-600 mb-1">LOB</div>
                    <div className="flex flex-wrap gap-1">
                      {filters.lob.map(l => (
                        <span key={l} className="px-2 py-1 bg-[#2d8b5f] text-white rounded text-xs">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {filters.status.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Status</div>
                    <div className="flex flex-wrap gap-1">
                      {filters.status.map(st => (
                        <span key={st} className="px-2 py-1 bg-[#2d8b5f] text-white rounded text-xs">
                          {st}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {filters.regulatoryBody.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Regulatory Body</div>
                    <div className="flex flex-wrap gap-1">
                      {filters.regulatoryBody.map(rb => (
                        <span key={rb} className="px-2 py-1 bg-[#2d8b5f] text-white rounded text-xs">
                          {rb}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}