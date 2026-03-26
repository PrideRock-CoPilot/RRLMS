/**
 * Breadcrumbs: src > app > components > layout > UserAgreementDialog
 * Purpose: Render the UserAgreementDialog UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, FileText } from "lucide-react";

import type { UserAgreementStatusRecord } from "../../lib/rrlmsModels";
import { UserAgreementDocument } from "../user-agreements/UserAgreementDocument";
import {

// Section: module implementation

  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

type UserAgreementDialogProps = {
  agreements: UserAgreementStatusRecord[];
  errorMessage: string;
  isLoading: boolean;
  isSubmitting: boolean;
  open: boolean;
  onAccept: (agreement: UserAgreementStatusRecord) => Promise<void>;
  onOpenChange: (open: boolean) => void;
};

function formatAgreementBadge(agreement: UserAgreementStatusRecord) {
  if (agreement.isPendingAcceptance) {
    return "Pending acceptance";
  }

  if (agreement.requiresAcceptance) {
    return agreement.acceptedAt ? `Accepted ${agreement.acceptedAt}` : "On file";
  }

  return "View only";
}

function formatAcceptedAt(value: string | null) {
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function selectInitialAgreement(agreements: UserAgreementStatusRecord[]) {
  return agreements.find((agreement) => agreement.isPendingAcceptance)?.id
    ?? agreements[0]?.id
    ?? null;
}

export function UserAgreementDialog({
  agreements,
  errorMessage,
  isLoading,
  isSubmitting,
  open,
  onAccept,
  onOpenChange,
}: UserAgreementDialogProps) {
  const [selectedAgreementId, setSelectedAgreementId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (!agreements.some((agreement) => agreement.id === selectedAgreementId)) {
      setSelectedAgreementId(selectInitialAgreement(agreements));
    }
  }, [agreements, open, selectedAgreementId]);

  const selectedAgreement = agreements.find(
    (agreement) => agreement.id === selectedAgreementId,
  ) ?? null;
  const pendingCount = agreements.filter((agreement) => agreement.isPendingAcceptance).length;
  const acceptedCount = agreements.filter((agreement) => agreement.isCurrentVersionAccepted).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[min(96vw,92rem)] max-w-none overflow-hidden border border-[color:var(--brand-border)] bg-white p-0 text-gray-900 dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)] sm:max-w-none">
        <div className="border-b border-[color:var(--brand-border)] bg-[linear-gradient(135deg,var(--brand-page-alt)_0%,var(--brand-surface)_100%)] px-6 py-6 dark:border-[color:var(--dark-border)] dark:bg-[linear-gradient(135deg,var(--dark-bg-deep)_0%,var(--dark-bg)_100%)]">
          <DialogHeader>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-full border border-[color:var(--brand-border)] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[color:var(--brand-primary-dark)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]">
                Agreement library
              </div>
              <div className="inline-flex rounded-full bg-[color:var(--brand-primary)] px-3 py-1 text-xs font-semibold text-white">
                {acceptedCount} acknowledged
              </div>
              {pendingCount > 0 ? (
                <div className="inline-flex rounded-full bg-[#fff5e8] px-3 py-1 text-xs font-semibold text-[#8a5413] dark:bg-[#3b2a16] dark:text-[#ffd39c]">
                  {pendingCount} pending
                </div>
              ) : null}
            </div>
            <DialogTitle className="text-2xl">User Agreement</DialogTitle>
            <DialogDescription className="max-w-3xl text-sm leading-6 text-gray-600 dark:text-[color:var(--brand-muted)]">
              Review the active agreement documents tied to this workspace account. Accepted agreements stay visible here so the user can confirm what is already on file.
            </DialogDescription>
          </DialogHeader>
        </div>

        {isLoading ? (
          <div className="px-6 py-8 text-sm text-gray-600 dark:text-[color:var(--brand-muted)]">
            Loading active agreements...
          </div>
        ) : errorMessage ? (
          <div className="px-6 py-8 text-sm text-[#8c3131] dark:text-[#ffb7b7]">
            {errorMessage}
          </div>
        ) : agreements.length === 0 ? (
          <div className="px-6 py-8 text-sm text-gray-600 dark:text-[color:var(--brand-muted)]">
            No active user agreements are currently published for this workspace.
          </div>
        ) : (
          <div className="grid min-h-[36rem] gap-0 md:grid-cols-[22rem_minmax(0,1fr)]">
            <aside className="border-b border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] p-4 dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] md:border-b-0 md:border-r">
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-[color:var(--dark-text-muted)]">
                Active documents
              </div>
              <div className="space-y-2">
                {agreements.map((agreement) => (
                  <button
                    key={agreement.id}
                    type="button"
                    onClick={() => setSelectedAgreementId(agreement.id)}
                    className={`w-full rounded-2xl border px-3 py-3 text-left transition-colors ${
                      agreement.id === selectedAgreementId
                        ? "border-[color:var(--brand-border)] bg-[color:var(--brand-surface)] text-[color:var(--brand-ink)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)]"
                        : "border-[color:var(--brand-border)] bg-white text-gray-700 hover:bg-[color:var(--brand-page-alt)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)] dark:hover:bg-[color:var(--dark-hover)]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${
                          agreement.isPendingAcceptance
                            ? "bg-[#fff5e8] text-[#8a5413] dark:bg-[#3b2a16] dark:text-[#ffd39c]"
                            : agreement.isCurrentVersionAccepted
                              ? "bg-[color:var(--brand-surface)] text-[var(--primary)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]"
                              : "bg-[#eef3f0] text-[#607586] dark:bg-[#1a2722] dark:text-[color:var(--dark-text-muted)]"
                        }`}
                      >
                        {agreement.isPendingAcceptance ? (
                          <Clock3 className="h-4 w-4" />
                        ) : agreement.isCurrentVersionAccepted ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{agreement.title}</div>
                        <div className="mt-1 text-xs text-gray-500 dark:text-[color:var(--dark-text-muted)]">
                          {agreement.agreementType} | Version {agreement.version}
                        </div>
                        <div className="mt-2 inline-flex rounded-full bg-[color:var(--brand-surface)] px-2.5 py-1 text-[11px] font-semibold text-[color:var(--brand-primary-dark)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]">
                          {formatAgreementBadge(agreement)}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </aside>

            <div className="max-h-[78vh] overflow-y-auto p-5">
              {selectedAgreement ? (
                <UserAgreementDocument
                  agreement={selectedAgreement}
                  headerSlot={
                    selectedAgreement.isPendingAcceptance ? (
                      <div className="rounded-full bg-[#fff5e8] px-3 py-1 text-xs font-semibold text-[#8a5413] dark:bg-[#3b2a16] dark:text-[#ffd39c]">
                        Acceptance required
                      </div>
                    ) : selectedAgreement.isCurrentVersionAccepted ? (
                      <div className="rounded-full bg-[color:var(--brand-surface)] px-3 py-1 text-xs font-semibold text-[color:var(--brand-primary-dark)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]">
                        Acknowledged
                      </div>
                    ) : null
                  }
                  className="shadow-[0_18px_40px_rgba(15,43,105,0.08)]"
                  footer={
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-gray-600 dark:text-[color:var(--brand-muted)]">
                        {selectedAgreement.isPendingAcceptance
                          ? "You can acknowledge this agreement directly from the account menu."
                          : selectedAgreement.requiresAcceptance
                            ? selectedAgreement.acceptedAt
                              ? `This account acknowledged the current version on ${formatAcceptedAt(selectedAgreement.acceptedAt)}.`
                              : "This agreement is already on file for your account."
                            : "This agreement is published for reference only."}
                      </p>

                      {selectedAgreement.isPendingAcceptance ? (
                        <button
                          type="button"
                          onClick={() => void onAccept(selectedAgreement)}
                          disabled={isSubmitting}
                          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-header-start)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isSubmitting ? "Saving..." : "I Agree"}
                        </button>
                      ) : null}
                    </div>
                  }
                />
              ) : null}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}