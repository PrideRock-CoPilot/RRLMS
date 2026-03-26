/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigDropdownsTab
 * Purpose: Render dropdown value administration without keeping that view markup inside the route file.
 * Public contract: Exports the dropdown-management tab used by the AdminConfig page.
 */
import { Plus, Trash2 } from "lucide-react";

import type { AdminDropdownValue } from "../../lib/rrlmsModels";
import { DROPDOWN_OPTIONS, type DropdownFormState } from "./adminConfigModels";

type AdminConfigDropdownsTabProps = {
  currentDropdownValues: AdminDropdownValue[];
  dropdownKeys: string[];
  dropdownForm: DropdownFormState;
  onCreate: () => Promise<void> | void;
  onDeactivate: (configValueId: string) => Promise<void> | void;
  onDropdownFormChange: (form: DropdownFormState) => void;
  onSelectedDropdownChange: (value: string) => void;
  selectedDropdown: string;
};

export function AdminConfigDropdownsTab({
  currentDropdownValues,
  dropdownKeys,
  dropdownForm,
  onCreate,
  onDeactivate,
  onDropdownFormChange,
  onSelectedDropdownChange,
  selectedDropdown,
}: AdminConfigDropdownsTabProps) {
  const selectedOption =
    DROPDOWN_OPTIONS.find((option) => option.key === selectedDropdown) ?? null;
  const hasConfiguredValues = dropdownKeys.includes(selectedDropdown);

  return (
    <div>
      <div className="mb-6">
        <p className="mb-4 text-sm text-gray-600">
          Manage dropdown values used throughout the system with effective date
          tracking. Inactive values remain historically visible for
          auditability.
        </p>

        <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <label
            htmlFor="admin-dropdown-selector"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Select Dropdown to Manage
          </label>
          <select
            id="admin-dropdown-selector"
            value={selectedDropdown}
            onChange={(event) => onSelectedDropdownChange(event.target.value)}
            className="w-full rounded border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            title="Select dropdown type"
            aria-label="Select dropdown type"
          >
            {DROPDOWN_OPTIONS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
          {selectedOption?.description ? (
            <p className="mt-2 text-sm text-gray-600">{selectedOption.description}</p>
          ) : null}
          {!hasConfiguredValues ? (
            <p className="mt-2 text-sm text-sky-700">
              No values have been configured for this dropdown yet. Add the first value below to make it active.
            </p>
          ) : null}
        </div>

        <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
          <h3 className="mb-4 font-semibold text-gray-800">Add New Value</h3>
          <div className="mb-4 grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm text-gray-700">Value</label>
              <input
                type="text"
                value={dropdownForm.display_value}
                onChange={(event) =>
                  onDropdownFormChange({
                    ...dropdownForm,
                    display_value: event.target.value,
                  })
                }
                placeholder="Enter value..."
                className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-700">
                Start Date
              </label>
              <input
                type="date"
                value={dropdownForm.start_date}
                onChange={(event) =>
                  onDropdownFormChange({
                    ...dropdownForm,
                    start_date: event.target.value,
                  })
                }
                title="Dropdown start date"
                 aria-label="Dropdown start date"
                className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-700">
                End Date (Optional)
              </label>
              <input
                type="date"
                value={dropdownForm.end_date}
                onChange={(event) =>
                  onDropdownFormChange({
                    ...dropdownForm,
                    end_date: event.target.value,
                  })
                }
                title="Dropdown end date"
                 aria-label="Dropdown end date"
                className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
          </div>
          <button
            onClick={() => void onCreate()}
            className="flex items-center gap-2 rounded bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
          >
            <Plus className="h-4 w-4" />
            Add Value
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
          <h3 className="font-semibold text-gray-800">
            Current Values -{" "}
            {selectedOption?.label ?? selectedDropdown}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Value
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Start Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  End Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Created By
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Created At
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentDropdownValues.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-700">
                    {item.value}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {item.startDate}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {item.endDate ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {item.createdBy}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {item.createdAt}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span
                      className={`rounded px-2 py-1 text-xs ${
                        item.endDate
                          ? "bg-red-100 text-red-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {item.endDate ? "Inactive" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {!item.endDate && (
                      <button
                        onClick={() => void onDeactivate(item.id)}
                        className="flex items-center gap-1 text-red-600 hover:text-red-800"
                        title="Deactivate value"
                        aria-label="Deactivate value"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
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
