import { useState } from "react";

export function AuditLog() {
  const [filterEntityType, setFilterEntityType] = useState("submission_instance");
  const [filterActorId, setFilterActorId] = useState("manager-1");

  const auditEvents = [
    {
      timestamp: "2026-03-03T06:37:14.2Z",
      entity: "export_job:1cf5df8-c324-5af4-bd45-0ec54f1906f",
      action: "CREATE",
      actor: "admin-1 (ANALYST)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.23.2Z",
      entity: "artifact_link:f8c1I-a4e9-5d83-bd04-9d8b78f1d5f6",
      action: "ADD_LINK",
      actor: "analyst-1 (ANALYST)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.22Z",
      entity: "submission_instance:7027adbc-24e2-4d3e-ecdf-9ec1c673caa",
      action: "STATE_TRANSITION",
      actor: "analyst-1 (ANALYST)",
      reason: "",
      comments: "compliance-1 (COMPLIANCE)",
    },
    {
      timestamp: "2026-03-03T06:10:29.22Z",
      entity: "task_instance:5d796bdc-c1995-470d-8b3f-1d3c061060ac4",
      action: "CANCELLED_BY_TRANSITION",
      actor: "owner-1 (BUSINESS_OWNER)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.23Z",
      entity: "submission_instance:7027adbc-24e2-4d3e-ecdf-9ec1c673caa",
      action: "STATE_TRANSITION",
      actor: "analyst-1 (ANALYST)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.22Z",
      entity: "task_instance:5d6f3c3e7-41f3f-42b0-67a6c-08f2ec55aaeff",
      action: "CREATE",
      actor: "owner-1 (BUSINESS_OWNER)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.23Z",
      entity: "task_instance:96f3b1a0f6-c195-470d-8b3f-1d3c061060ac4",
      action: "CREATE",
      actor: "manager-1 (MANAGER)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.22Z",
      entity: "submission_instance:7027adbc-24e2-4d3e-ecdf-9ec1c673caa",
      action: "STATE_TRANSITION",
      actor: "analyst-1 (ANALYST)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.22Z",
      entity: "task_instance:96f3b36fe7-4195-43f2-bbcf-0d928b307fe2",
      action: "CANCELLED_BY_TRANSITION",
      actor: "owner-1 (BUSINESS_OWNER)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.22Z",
      entity: "submission_instance:7027adbc-24e2-4d3e-ecdf-9ec1c673caa",
      action: "STATE_TRANSITION",
      actor: "analyst-1 (ANALYST)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.76Z",
      entity: "task_instance:c3524899-ba46-4322-acd3-ba4588a3b5a0",
      action: "CREATE",
      actor: "owner-1 (BUSINESS_OWNER)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.77Z",
      entity: "task_instance:03924899-ba46-4322-acd3-ba4588a3b5a0",
      action: "CANCELLED_BY_TRANSITION",
      actor: "manager-1 (MANAGER)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:29.76Z",
      entity: "artifact_link:7f66d4ee-3196-43f5-bc4c-c027fbe74b62",
      action: "ADD_LINK",
      actor: "analyst-1 (ANALYST)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:26.42Z",
      entity: "submission_instance:8f7bda71-c195-470d-8075-4d04564f53",
      action: "CREATE",
      actor: "analyst-1 (ANALYST)",
      reason: "DATA_QUALITY",
      comment: "",
    },
    {
      timestamp: "2026-03-03T06:10:28.76Z",
      entity: "task_instance:a2e5d6da-7e68-490c-b075-54d62d4e369",
      action: "STATE_TRANSITION",
      actor: "compliance-1 (COMPLIANCE)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:28.77Z",
      entity: "submission_instance:87fbd971-7e68-490c-b075-94d62d4e369",
      action: "CANCELLED_BY_TRANSITION",
      actor: "owner-1 (BUSINESS_OWNER)",
      reason: "",
      comments: "",
    },
    {
      timestamp: "2026-03-03T06:10:28.75Z",
      entity: "submission_instance:87fbd971-7e68-490c-b075-94d62d4e369",
      action: "STATE_TRANSITION",
      actor: "analyst-1 (ANALYST)",
      reason: "",
      comments: "",
    },
  ];

  return (
    <div className="p-6">
      <div className="bg-white/60 px-4 py-3 mb-6 rounded">
        <p className="text-sm text-gray-700">
          Authenticated as <span className="text-[#2d8b5f] font-medium">admin-1 (ADMIN)</span>
        </p>
      </div>

      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Audit Log</h2>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Filters</h3>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Entity Type</label>
              <select
                value={filterEntityType}
                onChange={(e) => setFilterEntityType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              >
                <option>submission_instance</option>
                <option>task_instance</option>
                <option>artifact_link</option>
                <option>export_job</option>
                <option>report_definition</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Actor ID</label>
              <input
                type="text"
                value={filterActorId}
                onChange={(e) => setFilterActorId(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>
            <div className="flex gap-2 mt-6">
              <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm">
                Search
              </button>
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

      {/* Audit Events */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Audit Events</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Timestamp (UTC)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Entity
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Action
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Actor
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Comments
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {auditEvents.map((event, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700">{event.timestamp}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 font-mono text-xs">
                    {event.entity}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{event.action}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{event.actor}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{event.reason}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{event.comments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
