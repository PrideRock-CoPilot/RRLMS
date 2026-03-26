/**
 * Breadcrumbs: src > app > components > user agreements > UserAgreementDocument
 * Purpose: Render the UserAgreementDocument UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { ReactNode } from "react";

import type { UserAgreementRecord } from "../../lib/rrlmsModels";
import { cn } from "../ui/utils";

type UserAgreementDocumentProps = {
  agreement: UserAgreementRecord;
  footer?: ReactNode;
  headerSlot?: ReactNode;
  className?: string;
};

function buildAgreementMetadata(agreement: UserAgreementRecord) {
  const parts = [`Version ${agreement.version}`, `Effective ${agreement.effectiveFrom}`];

  if (agreement.effectiveUntil) {
    parts.push(`Expires ${agreement.effectiveUntil}`);
  }

  return parts.join(" | ");
}

export function UserAgreementDocument({
  agreement,
  footer,
  headerSlot,
  className,
}: UserAgreementDocumentProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]",
        className,
      )}
    >
      <div className="border-b border-gray-200 px-6 py-4 dark:border-[color:var(--dark-border)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
              User Agreement
            </div>
            <h2 className="mt-1 text-xl font-semibold text-gray-900 dark:text-[color:var(--dark-text)]">
              {agreement.title}
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-[color:var(--brand-muted)]">
              {buildAgreementMetadata(agreement)}
            </p>
          </div>

          {headerSlot ? <div className="shrink-0">{headerSlot}</div> : null}
        </div>
      </div>

      <div className="max-h-[68vh] overflow-y-auto px-6 py-5">
        <div className="whitespace-pre-wrap text-sm leading-6 text-gray-700 dark:text-[color:var(--dark-text-secondary)]">
          {agreement.content}
        </div>
      </div>

      {footer ? (
        <div className="border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
