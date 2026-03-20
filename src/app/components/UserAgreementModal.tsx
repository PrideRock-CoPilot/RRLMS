/**
 * Breadcrumbs: src > app > components > UserAgreementModal
 * Purpose: Render the UserAgreementModal UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { UserAgreementRecord } from "../lib/rrlmsModels";
import { UserAgreementDocument } from "./user-agreements/UserAgreementDocument";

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
      <UserAgreementDocument
        agreement={agreement}
        className="max-h-[90vh] w-full max-w-3xl shadow-2xl"
        footer={
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-gray-600 dark:text-[#b3c9bd]">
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
        }
      />
    </div>
  );
}
