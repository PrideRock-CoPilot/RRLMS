export function Dashboard() {
  return (
    <div className="p-6">
      <div className="bg-white/60 px-4 py-3 mb-6 rounded">
        <p className="text-sm text-gray-700">
          Authenticated as <span className="text-[#2d8b5f] font-medium">admin-1 (ADMIN)</span>
        </p>
      </div>

      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Dashboard</h2>

      {/* Top Metrics Row 1 */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm text-gray-600 mb-2">Upcoming Due</h3>
          <p className="text-4xl font-semibold text-gray-800">1</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm text-gray-600 mb-2">Overdue Submissions</h3>
          <p className="text-4xl font-semibold text-gray-800">1</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm text-gray-600 mb-2">Open Submissions</h3>
          <p className="text-4xl font-semibold text-gray-800">9</p>
        </div>
      </div>

      {/* Top Metrics Row 2 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm text-gray-600 mb-2">Late Submissions</h3>
          <p className="text-4xl font-semibold text-gray-800">0</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm text-gray-600 mb-2">Failed Reviews</h3>
          <p className="text-4xl font-semibold text-gray-800">8</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm text-gray-600 mb-2">Open Sanctions</h3>
          <p className="text-4xl font-semibold text-gray-800">8</p>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Workload by State */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800">Workload by State</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    State
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Count
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-700">SUBMITTED</td>
                  <td className="px-6 py-4 text-sm text-gray-700">9</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Task Backlog by State */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800">Task Backlog by State</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    State
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Open Tasks
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500" colSpan={2}>
                    No data available
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
