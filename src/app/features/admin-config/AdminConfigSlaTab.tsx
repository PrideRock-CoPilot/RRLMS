/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigSlaTab
 * Purpose: Render SLA profile administration outside the AdminConfig route file.
 * Public contract: Exports the SLA-profile tab used by the AdminConfig page.
 */
import type { SlaProfileRecord } from "../../lib/rrlmsModels";
import type { SlaFormState } from "./adminConfigModels";

type AdminConfigSlaTabProps = {
  slaForm: SlaFormState;
  slaProfiles: SlaProfileRecord[];
  onCreate: () => Promise<void> | void;
  onSlaFormChange: (form: SlaFormState) => void;
};

export function AdminConfigSlaTab({
  slaForm,
  slaProfiles,
  onCreate,
  onSlaFormChange,
}: AdminConfigSlaTabProps) {
  return (
    <div>
      <div className="mb-6">
        <p className="mb-4 text-sm text-gray-600">
          Define SLA profiles that drive review and submission timelines for
          regulatory work.
        </p>
        <div className="mb-4 grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Profile Code"
            value={slaForm.code}
            onChange={(event) =>
              onSlaFormChange({ ...slaForm, code: event.target.value })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <input
            type="text"
            placeholder="Profile Name"
            value={slaForm.name}
            onChange={(event) =>
              onSlaFormChange({ ...slaForm, name: event.target.value })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <input
            type="text"
            placeholder="Description"
            value={slaForm.description}
            onChange={(event) =>
              onSlaFormChange({ ...slaForm, description: event.target.value })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <input
            type="number"
            placeholder="Review Days"
            value={slaForm.review_days}
            onChange={(event) =>
              onSlaFormChange({ ...slaForm, review_days: event.target.value })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <input
            type="number"
            placeholder="Submission Days"
            value={slaForm.submission_days}
            onChange={(event) =>
              onSlaFormChange({
                ...slaForm,
                submission_days: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
        <button
          onClick={() => void onCreate()}
          className="rounded bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
        >
          Create SLA Profile
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Code
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Description
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Review Days
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Submission Days
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Active
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {slaProfiles.map((profile) => (
              <tr key={profile.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">
                  {profile.code}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {profile.name}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {profile.description}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {profile.reviewDays}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {profile.submissionDays}
                </td>
                <td className="px-4 py-3 text-sm">
                  <span
                    className={`rounded px-2 py-1 text-xs ${
                      profile.active
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {profile.active ? "Yes" : "No"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
