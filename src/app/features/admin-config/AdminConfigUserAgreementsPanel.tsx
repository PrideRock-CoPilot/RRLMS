/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigUserAgreementsPanel
 * Purpose: Render user-agreement creation and summary details outside the AdminConfig route file.
 * Public contract: Exports the user-agreement panel used by the AdminConfig access tab.
 */
import type { AgreementFormState } from "./adminConfigModels";

type AdminConfigUserAgreementsPanelProps = {
  activeAgreementCount: number;
  agreementForm: AgreementFormState;
  reviewedAccessRequestCount: number;
  onAgreementFormChange: (form: AgreementFormState) => void;
  onCreate: () => Promise<void> | void;
};

export function AdminConfigUserAgreementsPanel({
  activeAgreementCount,
  agreementForm,
  reviewedAccessRequestCount,
  onAgreementFormChange,
  onCreate,
}: AdminConfigUserAgreementsPanelProps) {
  return (
    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-6">
      <h3 className="font-semibold text-gray-800">User Agreements</h3>
      <select
        value={agreementForm.agreement_type}
        onChange={(event) =>
          onAgreementFormChange({
            ...agreementForm,
            agreement_type: event.target.value,
          })
        }
        className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        title="Agreement type"
        aria-label="Agreement type"
      >
        {["TERMS_OF_SERVICE", "PRIVACY_POLICY", "ACCEPTABLE_USE", "CUSTOM"].map(
          (type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ),
        )}
      </select>
      <input
        type="text"
        value={agreementForm.title}
        onChange={(event) =>
          onAgreementFormChange({ ...agreementForm, title: event.target.value })
        }
        className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        placeholder="Agreement title"
      />
      <input
        type="text"
        value={agreementForm.version}
        onChange={(event) =>
          onAgreementFormChange({
            ...agreementForm,
            version: event.target.value,
          })
        }
        className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        placeholder="Version"
      />
      <textarea
        value={agreementForm.content}
        onChange={(event) =>
          onAgreementFormChange({
            ...agreementForm,
            content: event.target.value,
          })
        }
        rows={5}
        className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        placeholder="Agreement content"
      />
      <button
        onClick={() => void onCreate()}
        className="rounded bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
      >
        Create User Agreement
      </button>
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
        Active agreements: {activeAgreementCount}. Reviewed access requests:{" "}
        {reviewedAccessRequestCount}.
      </div>
    </div>
  );
}
