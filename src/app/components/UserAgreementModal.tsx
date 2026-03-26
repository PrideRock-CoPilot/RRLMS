/**
 * Breadcrumbs: src > app > components > UserAgreementModal
 * Purpose: Render the UserAgreementModal UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { UserAgreementRecord } from "../lib/rrlmsModels";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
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
    <Dialog open>
      <DialogContent
        hideCloseButton
        className="max-h-[92vh] w-[min(96vw,64rem)] max-w-none overflow-hidden border border-[color:var(--brand-border)] bg-white p-0 text-gray-900 dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)] sm:max-w-none"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader className="border-b border-[color:var(--brand-border)] bg-[linear-gradient(135deg,var(--brand-page-alt)_0%,var(--brand-surface)_100%)] px-6 py-6 dark:border-[color:var(--dark-border)] dark:bg-[linear-gradient(135deg,var(--dark-bg-deep)_0%,var(--dark-bg)_100%)]">
          <DialogTitle className="text-2xl">User Agreement</DialogTitle>
          <DialogDescription className="text-sm leading-6 text-gray-600 dark:text-[color:var(--brand-muted)]">
            You must accept this agreement before you can use RRLMS.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[78vh] overflow-y-auto p-5">
          <UserAgreementDocument
            agreement={agreement}
            className="shadow-[0_18px_40px_rgba(15,32,25,0.08)]"
            footer={
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-gray-600 dark:text-[color:var(--brand-muted)]">
                  Accept the current agreement to unlock the workspace.
                </p>
                <button
                  type="button"
                  onClick={() => void onAccept()}
                  disabled={isSubmitting}
                  className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-header-start)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Saving..." : "I Agree"}
                </button>
              </div>
            }
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
