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
      <DialogContent className="max-h-[92vh] w-[min(96vw,92rem)] max-w-none overflow-hidden border border-[#d7ebe1] bg-white p-0 text-gray-900 dark:border-[#234034] dark:bg-[#13201b] dark:text-[#f4faf7] sm:max-w-none">
        <div className="border-b border-[#d7ebe1] bg-[linear-gradient(135deg,#f5fbf7_0%,#edf7f2_100%)] px-6 py-6 dark:border-[#234034] dark:bg-[linear-gradient(135deg,#101916_0%,#14231d_100%)]">
          <DialogHeader>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-full border border-[#cfe3d8] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#1a4d3a] dark:border-[#294239] dark:bg-[#183126] dark:text-[#d8eee5]">
                Agreement library
              </div>
              <div className="inline-flex rounded-full bg-[#1f5b43] px-3 py-1 text-xs font-semibold text-white">
                {acceptedCount} acknowledged
              </div>
              {pendingCount > 0 ? (
                <div className="inline-flex rounded-full bg-[#fff5e8] px-3 py-1 text-xs font-semibold text-[#8a5413] dark:bg-[#3b2a16] dark:text-[#ffd39c]">
                  {pendingCount} pending
                </div>
              ) : null}
            </div>
            <DialogTitle className="text-2xl">User Agreement</DialogTitle>
            <DialogDescription className="max-w-3xl text-sm leading-6 text-gray-600 dark:text-[#b3c9bd]">
              Review the active agreement documents tied to this workspace account. Accepted agreements stay visible here so the user can confirm what is already on file.
            </DialogDescription>
          </DialogHeader>
        </div>

        {isLoading ? (
          <div className="px-6 py-8 text-sm text-gray-600 dark:text-[#b3c9bd]">
            Loading active agreements...
          </div>
        ) : errorMessage ? (
          <div className="px-6 py-8 text-sm text-[#8c3131] dark:text-[#ffb7b7]">
            {errorMessage}
          </div>
        ) : agreements.length === 0 ? (
          <div className="px-6 py-8 text-sm text-gray-600 dark:text-[#b3c9bd]">
            No active user agreements are currently published for this workspace.
          </div>
        ) : (
          <div className="grid min-h-[36rem] gap-0 md:grid-cols-[22rem_minmax(0,1fr)]">
            <aside className="border-b border-[#d7ebe1] bg-[#f7fbf9] p-4 dark:border-[#234034] dark:bg-[#101916] md:border-b-0 md:border-r">
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-[#9ab8ab]">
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
                        ? "border-[#9fcbb7] bg-[#e8f4ee] text-[#163b2e] dark:border-[#36604e] dark:bg-[#183126] dark:text-[#e8f4ee]"
                        : "border-[#d7ebe1] bg-white text-gray-700 hover:bg-[#f7fbf9] dark:border-[#274338] dark:bg-[#13201b] dark:text-[#cfe2d8] dark:hover:bg-[#16231e]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${
                          agreement.isPendingAcceptance
                            ? "bg-[#fff5e8] text-[#8a5413] dark:bg-[#3b2a16] dark:text-[#ffd39c]"
                            : agreement.isCurrentVersionAccepted
                              ? "bg-[#edf7f2] text-[#2d8b5f] dark:bg-[#1d362d] dark:text-[#d8eee5]"
                              : "bg-[#eef3f0] text-[#607586] dark:bg-[#1a2722] dark:text-[#9ab8ab]"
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
                        <div className="mt-1 text-xs text-gray-500 dark:text-[#92afa1]">
                          {agreement.agreementType} | Version {agreement.version}
                        </div>
                        <div className="mt-2 inline-flex rounded-full bg-[#edf7f2] px-2.5 py-1 text-[11px] font-semibold text-[#1a4d3a] dark:bg-[#1d362d] dark:text-[#d8eee5]">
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
                      <div className="rounded-full bg-[#edf7f2] px-3 py-1 text-xs font-semibold text-[#1a4d3a] dark:bg-[#1d362d] dark:text-[#d8eee5]">
                        Acknowledged
                      </div>
                    ) : null
                  }
                  className="shadow-[0_18px_40px_rgba(15,32,25,0.08)]"
                  footer={
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-gray-600 dark:text-[#b3c9bd]">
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
                          className="rounded-lg bg-[#2d8b5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#26754f] disabled:cursor-not-allowed disabled:opacity-60"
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