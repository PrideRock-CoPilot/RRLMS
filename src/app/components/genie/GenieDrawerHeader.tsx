/**
 * Breadcrumbs: src > app > components > genie > GenieDrawerHeader
 * Purpose: Render the shared Genie drawer header and action controls outside the tracked drawer shell.
 * Public contract: Exports the header component used by the tracked GenieDrawer component.
 */

import { Plus, RefreshCw, Sparkles, X } from "lucide-react";

import type { GenieShellState } from "../../lib/genieApi";

type GenieDrawerHeaderProps = {
  shellState: GenieShellState | null;
  onClose: () => void;
  onRefresh: () => void;
  onStartFreshConversation: () => void;
};

export function GenieDrawerHeader({
  shellState,
  onClose,
  onRefresh,
  onStartFreshConversation,
}: GenieDrawerHeaderProps) {
  return (
    <div className="border-b border-[color:var(--brand-border)] bg-white px-5 py-4 dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[color:var(--brand-primary-dark)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[color:var(--brand-primary-dark)] to-[color:var(--brand-primary)] text-white shadow-sm dark:from-[color:var(--dark-bg)] dark:to-[#003DA5]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-base font-semibold text-gray-900 dark:text-[color:var(--dark-text)]">
                {shellState?.spaceTitle || "Genie"}
              </div>
              <div className="truncate text-xs text-gray-500 dark:text-[color:var(--dark-text-muted)]">
                {shellState?.enabled
                  ? shellState.spaceDescription || "Natural language analytics for RRLMS"
                  : "Databricks Genie assistant"}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onStartFreshConversation}
            className="inline-flex items-center gap-2 rounded-xl border border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] px-3 py-2 text-sm font-medium text-[color:var(--brand-primary-dark)] transition-colors hover:bg-[color:var(--brand-surface)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)] dark:hover:bg-[color:var(--dark-hover)]"
          >
            <Plus className="h-4 w-4" />
            New chat
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] text-[color:var(--brand-primary-dark)] transition-colors hover:bg-[color:var(--brand-surface)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)] dark:hover:bg-[color:var(--dark-hover)]"
            title="Refresh Genie"
            aria-label="Refresh Genie"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] text-[color:var(--brand-primary-dark)] transition-colors hover:bg-[color:var(--brand-surface)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)] dark:hover:bg-[color:var(--dark-hover)]"
            title="Close Genie"
            aria-label="Close Genie"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
