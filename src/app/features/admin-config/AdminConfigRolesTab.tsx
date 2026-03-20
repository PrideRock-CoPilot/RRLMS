/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigRolesTab
 * Purpose: Render role-scope administration outside the AdminConfig route file.
 * Public contract: Exports the role-scope tab used by the AdminConfig page.
 */
import type { RoleScopeRecord } from "../../lib/rrlmsModels";
import type { RoleScopeFormState } from "./adminConfigModels";

type AdminConfigRolesTabProps = {
  principalSuggestions: string[];
  roleOptions: string[];
  roleScopes: RoleScopeRecord[];
  roleScopeForm: RoleScopeFormState;
  onCreate: () => Promise<void> | void;
  onRoleScopeFormChange: (form: RoleScopeFormState) => void;
};

export function AdminConfigRolesTab({
  principalSuggestions,
  roleOptions,
  roleScopes,
  roleScopeForm,
  onCreate,
  onRoleScopeFormChange,
}: AdminConfigRolesTabProps) {
  return (
    <div>
      <div className="mb-6">
        <p className="mb-4 text-sm text-gray-600">
          Define role-based access control by assigning principals to roles with
          optional LOB, state, and submission-state scoping.
        </p>
        <div className="mb-2 grid grid-cols-2 gap-4">
          <div>
            <input
              list="admin-principal-suggestions"
              type="text"
              placeholder="Principal ID"
              value={roleScopeForm.principal}
              onChange={(event) =>
                onRoleScopeFormChange({
                  ...roleScopeForm,
                  principal: event.target.value,
                })
              }
              className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            />
            <datalist id="admin-principal-suggestions">
              {principalSuggestions.map((suggestion) => (
                <option key={suggestion} value={suggestion.split(" • ")[0]} />
              ))}
            </datalist>
          </div>
          <select
            value={roleScopeForm.role}
            onChange={(event) =>
              onRoleScopeFormChange({
                ...roleScopeForm,
                role: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            title="Select role"
          >
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="LOB (optional)"
            value={roleScopeForm.lob}
            onChange={(event) =>
              onRoleScopeFormChange({
                ...roleScopeForm,
                lob: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
          />
          <input
            type="text"
            placeholder="State (optional)"
            value={roleScopeForm.state}
            onChange={(event) =>
              onRoleScopeFormChange({
                ...roleScopeForm,
                state: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
          />
        </div>
        <input
          type="text"
          placeholder="Submission State (optional)"
          value={roleScopeForm.submission_state}
          onChange={(event) =>
            onRoleScopeFormChange({
              ...roleScopeForm,
              submission_state: event.target.value,
            })
          }
          className="mb-4 w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
        />
        <button
          onClick={() => void onCreate()}
          className="rounded bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
        >
          Create Scope
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Principal
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Role
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                LOB
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                State
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Sub State
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {roleScopes.map((scope) => (
              <tr key={scope.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">
                  {scope.principal}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {scope.role}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">{scope.lob}</td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {scope.state}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {scope.submissionState}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
