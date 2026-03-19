import type { UserAgreementRecord } from "../lib/rrlmsModels";

type UserAgreementModalProps = {
  agreement: UserAgreementRecord;
  onAccept: () => Promise<void>;
  isSubmitting: boolean;
};

export function UserAgreementModal({
  agreement,
  onAccept,
  isSubmitting,
}: UserAgreementModalProps) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[rgba(16,24,40,0.35)] p-6">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2d8b5f]">
            User Agreement
          </div>
          <h2 className="mt-1 text-xl font-semibold text-gray-900">{agreement.title}</h2>
          <p className="mt-1 text-sm text-gray-600">
            Version {agreement.version} • Effective {agreement.effectiveFrom}
          </p>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
          <div className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
            {agreement.content}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-4">
          <p className="text-sm text-gray-600">
            You must accept this agreement before you can use RRLMS.
          </p>
          <button
            type="button"
            onClick={() => void onAccept()}
            disabled={isSubmitting}
            className="rounded-lg bg-[#2d8b5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#26754f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "I Agree"}
          </button>
        </div>
      </div>
    </div>
  );
}