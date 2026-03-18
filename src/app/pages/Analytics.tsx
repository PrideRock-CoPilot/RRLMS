export function Analytics() {
  const operationalData = [
    { label: "Upcoming Due", value: 1 },
    { label: "Overdue", value: 1 },
    { label: "Total Open", value: 9 },
  ];

  const complianceData = [
    { label: "On-Time", value: 4 },
    { label: "Late", value: 0 },
    { label: "Rejections", value: 8 },
    { label: "Resubmissions", value: 0 },
    { label: "Sanctions Total", value: 9600 },
  ];

  const riskData = [
    { label: "Overdue Submissions", value: 1 },
    { label: "Overdue Tasks", value: 0 },
    { label: "Failed Decisions", value: 8 },
    { label: "Open Sanctions", value: 8 },
  ];

  const exportJobs = [
    {
      requestedAt: "3/2/2026, 12:49:37 AM",
      type: "operational",
      format: "CSV",
      status: "COMPLETED",
      runs: 5,
      requestedBy: "admin-1",
    },
    {
      requestedAt: "3/1/2026, 11:30:15 PM",
      type: "compliance",
      format: "XLSX",
      status: "COMPLETED",
      runs: 3,
      requestedBy: "admin-1",
    },
    {
      requestedAt: "2/28/2026, 10:15:42 AM",
      type: "risk",
      format: "PDF",
      status: "COMPLETED",
      runs: 2,
      requestedBy: "manager-1",
    },
  ];

  return (
    <div className="p-6">
      <div className="bg-white/60 px-4 py-3 mb-6 rounded">
        <p className="text-sm text-gray-700">
          Authenticated as <span className="text-[#2d8b5f] font-medium">admin-1 (ADMIN)</span>
        </p>
      </div>

      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Analytics (FR-7)</h2>

      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Operational */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800">Operational</h3>
          </div>
          <div className="p-6">
            <div className="space-y-3 mb-4">
              {operationalData.map((item) => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">{item.label}</span>
                  <span className="text-sm font-semibold text-gray-800">{item.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
                Export CSV
              </button>
              <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
                Export XLSX
              </button>
              <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
                Export PDF
              </button>
            </div>
          </div>
        </div>

        {/* Compliance */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800">Compliance</h3>
          </div>
          <div className="p-6">
            <div className="space-y-3 mb-4">
              {complianceData.map((item) => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">{item.label}</span>
                  <span className="text-sm font-semibold text-gray-800">{item.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
                Export CSV
              </button>
              <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
                Export XLSX
              </button>
              <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
                Export PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Risk */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Risk</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-4 gap-4 mb-4">
            {riskData.map((item) => (
              <div key={item.label}>
                <span className="block text-sm text-gray-700">{item.label}</span>
                <span className="block text-2xl font-semibold text-gray-800">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
              Export CSV
            </button>
            <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
              Export XLSX
            </button>
            <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
              Export PDF
            </button>
          </div>
        </div>
      </div>

      {/* Export Job Center */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Export Job Center</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Requested At
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Format
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Runs
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Requested By
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {exportJobs.map((job, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700">{job.requestedAt}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{job.type}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{job.format}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                      {job.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{job.runs}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{job.requestedBy}</td>
                  <td className="px-4 py-3 text-sm">
                    <button className="text-[#2d8b5f] hover:text-[#3d9b6f] text-xs">
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
