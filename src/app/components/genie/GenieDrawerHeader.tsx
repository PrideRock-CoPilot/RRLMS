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
    <div className="border-b border-[#dceee5] bg-white px-5 py-4 dark:border-[#244035] dark:bg-[#13201b]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[#1a4d3a]">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1a4d3a] to-[#2d6b4f] text-white shadow-sm dark:from-[#23503e] dark:to-[#356851]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-base font-semibold text-gray-900 dark:text-[#f4faf7]">
                {shellState?.spaceTitle || "Genie"}
              </div>
              <div className="truncate text-xs text-gray-500 dark:text-[#9ab8ab]">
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
            className="inline-flex items-center gap-2 rounded-xl border border-[#d5e8dd] bg-[#f7fbf9] px-3 py-2 text-sm font-medium text-[#1a4d3a] transition-colors hover:bg-[#edf7f2] dark:border-[#274338] dark:bg-[#16231e] dark:text-[#e5f2ec] dark:hover:bg-[#1c2d26]"
          >
            <Plus className="h-4 w-4" />
            New chat
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5e8dd] bg-[#f7fbf9] text-[#1a4d3a] transition-colors hover:bg-[#edf7f2] dark:border-[#274338] dark:bg-[#16231e] dark:text-[#e5f2ec] dark:hover:bg-[#1c2d26]"
            title="Refresh Genie"
            aria-label="Refresh Genie"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5e8dd] bg-[#f7fbf9] text-[#1a4d3a] transition-colors hover:bg-[#edf7f2] dark:border-[#274338] dark:bg-[#16231e] dark:text-[#e5f2ec] dark:hover:bg-[#1c2d26]"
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
