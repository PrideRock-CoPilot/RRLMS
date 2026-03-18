import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

type TabType = "dropdowns" | "holidays" | "roles" | "notifications" | "sla" | "ops";

type DropdownValue = {
  id: string;
  value: string;
  startDate: string;
  endDate: string | null;
  createdBy: string;
  createdAt: string;
};

export function AdminConfig() {
  const [activeTab, setActiveTab] = useState<TabType>("dropdowns");
  const [newDate, setNewDate] = useState("");
  
  // Dropdown Management State
  const [selectedDropdown, setSelectedDropdown] = useState<string>("payor");
  const [newValue, setNewValue] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState("");

  // Dropdown values with SCD (Slowly Changing Dimension) tracking
  const [payorValues, setPayorValues] = useState<DropdownValue[]>([
    { id: "1", value: "Medicaid", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "2", value: "Medicare", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "3", value: "Exchange", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
  ]);

  const [stateValues, setStateValues] = useState<DropdownValue[]>([
    { id: "1", value: "MN", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "2", value: "TX", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "3", value: "CA", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "4", value: "NY", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "5", value: "FL", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
  ]);

  const [lobValues, setLobValues] = useState<DropdownValue[]>([
    { id: "1", value: "Individual", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "2", value: "Group", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "3", value: "Large Group", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
  ]);

  const [frequencyValues, setFrequencyValues] = useState<DropdownValue[]>([
    { id: "1", value: "Monthly", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "2", value: "Quarterly", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "3", value: "Annual", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "4", value: "Ad Hoc", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
  ]);

  const [filingBasisValues, setFilingBasisValues] = useState<DropdownValue[]>([
    { id: "1", value: "Calendar", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "2", value: "Fiscal", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
  ]);

  const [submissionChannelValues, setSubmissionChannelValues] = useState<DropdownValue[]>([
    { id: "1", value: "MANUAL", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "2", value: "API", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "3", value: "EMAIL", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
  ]);

  const [slaProfileValues, setSlaProfileValues] = useState<DropdownValue[]>([
    { id: "1", value: "STANDARD", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "2", value: "EXPEDITED", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
    { id: "3", value: "CUSTOM", startDate: "2024-01-01", endDate: null, createdBy: "admin-1", createdAt: "2024-01-01" },
  ]);

  // Get current dropdown values based on selection
  const getCurrentDropdownData = (): { values: DropdownValue[], setter: (val: DropdownValue[]) => void } => {
    switch (selectedDropdown) {
      case "payor":
        return { values: payorValues, setter: setPayorValues };
      case "state":
        return { values: stateValues, setter: setStateValues };
      case "lob":
        return { values: lobValues, setter: setLobValues };
      case "frequency":
        return { values: frequencyValues, setter: setFrequencyValues };
      case "filingBasis":
        return { values: filingBasisValues, setter: setFilingBasisValues };
      case "submissionChannel":
        return { values: submissionChannelValues, setter: setSubmissionChannelValues };
      case "slaProfile":
        return { values: slaProfileValues, setter: setSlaProfileValues };
      default:
        return { values: payorValues, setter: setPayorValues };
    }
  };

  const handleAddValue = () => {
    const { values, setter } = getCurrentDropdownData();
    if (newValue.trim()) {
      const newEntry: DropdownValue = {
        id: (values.length + 1).toString(),
        value: newValue.trim(),
        startDate: startDate,
        endDate: endDate || null,
        createdBy: "admin-1",
        createdAt: new Date().toISOString().split('T')[0],
      };
      setter([...values, newEntry]);
      setNewValue("");
      setStartDate(new Date().toISOString().split('T')[0]);
      setEndDate("");
    }
  };

  const handleEndDateValue = (id: string, end: string) => {
    const { values, setter } = getCurrentDropdownData();
    setter(values.map(item => 
      item.id === id ? { ...item, endDate: end } : item
    ));
  };

  const handleRemoveValue = (id: string) => {
    const { values, setter } = getCurrentDropdownData();
    const today = new Date().toISOString().split('T')[0];
    setter(values.map(item => 
      item.id === id ? { ...item, endDate: today } : item
    ));
  };

  // Other admin config data
  const holidayCalendars = [
    { code: "US_MN", marketState: "MN", name: "Minnesota Calendar", dates: 3 },
  ];

  const roleScopes = [
    {
      principal: "analyst-1",
      role: "ANALYST",
      lob: "Medicaid",
      state: "-",
      submissionState: "-",
    },
    {
      principal: "analyst-2",
      role: "ANALYST",
      lob: "Exchange",
      state: "-",
      submissionState: "-",
    },
    {
      principal: "manager-1",
      role: "MANAGER",
      lob: "-",
      state: "-",
      submissionState: "-",
    },
  ];

  const notificationRules = [
    {
      code: "TASK_OVERDUE_EMAIL",
      trigger: "TASK_OVERDUE",
      channel: "EMAIL",
      recipients: "manager-1@example.com",
    },
  ];

  const slaProfiles = [
    { code: "STANDARD", name: "Standard SLA", description: "Escalate quickly for overdue items", active: true },
  ];

  return (
    <div className="p-6">
      <div className="bg-white/60 px-4 py-3 mb-6 rounded">
        <p className="text-sm text-gray-700">
          Authenticated as <span className="text-[#2d8b5f] font-medium">admin-1 (ADMIN)</span>
        </p>
      </div>

      <h2 className="text-2xl font-semibold text-gray-800 mb-6">
        Admin Configuration
      </h2>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab("dropdowns")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "dropdowns"
                  ? "border-[#2d8b5f] text-[#2d8b5f]"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Dropdown Values
            </button>
            <button
              onClick={() => setActiveTab("holidays")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "holidays"
                  ? "border-[#2d8b5f] text-[#2d8b5f]"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Holiday Calendars
            </button>
            <button
              onClick={() => setActiveTab("roles")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "roles"
                  ? "border-[#2d8b5f] text-[#2d8b5f]"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Role Scopes
            </button>
            <button
              onClick={() => setActiveTab("notifications")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "notifications"
                  ? "border-[#2d8b5f] text-[#2d8b5f]"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Notifications
            </button>
            <button
              onClick={() => setActiveTab("sla")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "sla"
                  ? "border-[#2d8b5f] text-[#2d8b5f]"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              SLA Profiles
            </button>
            <button
              onClick={() => setActiveTab("ops")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "ops"
                  ? "border-[#2d8b5f] text-[#2d8b5f]"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Operations
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Dropdown Values Tab */}
          {activeTab === "dropdowns" && (
            <div>
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-4">
                  Manage dropdown values used throughout the system with effective date tracking. All changes are tracked in the backend using a slowly changing dimension pattern.
                </p>
                
                {/* Dropdown Selector */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Dropdown to Manage</label>
                  <select
                    value={selectedDropdown}
                    onChange={(e) => setSelectedDropdown(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  >
                    <option value="payor">Payor (Medicaid, Medicare, Exchange)</option>
                    <option value="state">State (MN, TX, CA, etc.)</option>
                    <option value="lob">Line of Business (Individual, Group, etc.)</option>
                    <option value="frequency">Frequency (Monthly, Quarterly, Annual)</option>
                    <option value="filingBasis">Filing Basis (Calendar, Fiscal)</option>
                    <option value="submissionChannel">Submission Channel (MANUAL, API, EMAIL)</option>
                    <option value="slaProfile">SLA Profile (STANDARD, EXPEDITED, CUSTOM)</option>
                  </select>
                </div>

                {/* Add New Value Form */}
                <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                  <h3 className="font-semibold text-gray-800 mb-4">Add New Value</h3>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Value</label>
                      <input
                        type="text"
                        value={newValue}
                        onChange={(e) => setNewValue(e.target.value)}
                        placeholder="Enter value..."
                        className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">End Date (Optional)</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleAddValue}
                    className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Value
                  </button>
                </div>
              </div>

              {/* Values Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-800">
                    Current Values - {selectedDropdown.charAt(0).toUpperCase() + selectedDropdown.slice(1)}
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Value</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Start Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">End Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Created By</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Created At</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {getCurrentDropdownData().values.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-gray-700">{item.value}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{item.startDate}</td>
                          <td className="px-4 py-3 text-sm">
                            {item.endDate ? (
                              <span className="text-gray-700">{item.endDate}</span>
                            ) : (
                              <div className="flex gap-1">
                                <input
                                  type="date"
                                  onChange={(e) => handleEndDateValue(item.id, e.target.value)}
                                  className="px-2 py-1 border border-gray-300 rounded text-xs bg-gray-50 w-32"
                                />
                                <button
                                  onClick={(e) => {
                                    const input = (e.target as HTMLButtonElement).previousElementSibling as HTMLInputElement;
                                    if (input.value) handleEndDateValue(item.id, input.value);
                                  }}
                                  className="px-2 py-1 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-xs"
                                >
                                  Set
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700">{item.createdBy}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{item.createdAt}</td>
                          <td className="px-4 py-3 text-sm">
                            {item.endDate ? (
                              <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">Inactive</span>
                            ) : (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">Active</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <button
                              onClick={() => handleRemoveValue(item.id)}
                              className="text-red-600 hover:text-red-800 flex items-center gap-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
                  <p className="text-xs text-gray-600">
                    <strong>Note:</strong> Values with end dates are inactive and won't appear in dropdowns. All changes are tracked in the backend audit log.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Holiday Calendars Tab */}
          {activeTab === "holidays" && (
            <div>
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-4">
                  Configure holiday calendars by market/state to exclude holidays from SLA calculations.
                </p>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Code (e.g., US_MN)"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                  <input
                    type="text"
                    placeholder="State"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                  <input
                    type="text"
                    placeholder="Calendar Name"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded">
                  Create Calendar
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Code</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">State</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Dates</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Add Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {holidayCalendars.map((cal, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-700">{cal.code}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{cal.marketState}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{cal.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{cal.dates}</td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex gap-1">
                            <input
                              type="text"
                              placeholder="yyyy/mm/dd"
                              value={newDate}
                              onChange={(e) => setNewDate(e.target.value)}
                              className="px-2 py-1 border border-gray-300 rounded text-xs bg-gray-50 w-28"
                            />
                            <button className="px-2 py-1 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-xs">
                              Add
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Role Scopes Tab */}
          {activeTab === "roles" && (
            <div>
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-4">
                  Define role-based access control by assigning principals to roles with optional LOB and state scoping.
                </p>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Principal ID"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                  <select className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]">
                    <option>ANALYST</option>
                    <option>MANAGER</option>
                    <option>BUSINESS_OWNER</option>
                    <option>COMPLIANCE</option>
                    <option>ADMIN</option>
                  </select>
                  <input
                    type="text"
                    placeholder="LOB (optional)"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                  <input
                    type="text"
                    placeholder="State (optional)"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded">
                  Create Scope
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Principal</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Role</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">LOB</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">State</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Sub State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {roleScopes.map((scope, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-700">{scope.principal}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{scope.role}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{scope.lob}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{scope.state}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{scope.submissionState}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <div>
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-4">
                  Configure notification rules to alert users about important events.
                </p>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Rule Code"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                  <select className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]">
                    <option>TASK_OVERDUE</option>
                    <option>SUBMISSION_OVERDUE</option>
                    <option>APPROVAL_NEEDED</option>
                  </select>
                  <select className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]">
                    <option>EMAIL</option>
                    <option>SLACK</option>
                    <option>TEAMS</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Recipients (comma-separated)"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded">
                  Create Rule
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Code</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Trigger</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Channel</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Recipients</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {notificationRules.map((rule, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-700">{rule.code}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{rule.trigger}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{rule.channel}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{rule.recipients}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SLA Profiles Tab */}
          {activeTab === "sla" && (
            <div>
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-4">
                  Define Service Level Agreement (SLA) profiles for regulatory submissions.
                </p>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Profile Code"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                  <input
                    type="text"
                    placeholder="Profile Name"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded">
                  Create SLA Profile
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Code</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Description</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {slaProfiles.map((profile, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-700">{profile.code}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{profile.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{profile.description}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                            {profile.active ? "Yes" : "No"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Operations Tab */}
          {activeTab === "ops" && (
            <div>
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-4">
                  Administrative operations and system maintenance tools.
                </p>
              </div>
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-800 mb-2">Data Management</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Seed the database with sample data for testing and development.
                  </p>
                  <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded">
                    Seed Dummy Data
                  </button>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-800 mb-2">Scenario Reset</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Reset the system to a predefined scenario state for testing.
                  </p>
                  <button className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded">
                    Reset Scenario Deck
                  </button>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-800 mb-2">Archive Job</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Run the archival job to move old submissions to long-term storage.
                  </p>
                  <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded">
                    Run Archive Job
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}