/**
 * Breadcrumbs: src > app > components > layout > WorkspaceSidebar
 * Purpose: Render the shared workspace sidebar used by the main application layout.
 * Public contract: Exports the sidebar shell used by the tracked Layout component.
 */

import type { LucideIcon } from "lucide-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { NavLink } from "react-router";

import type { CurrentAccessData } from "../../lib/rrlmsModels";
import { SidebarAccountMenu } from "./SidebarAccountMenu";
import { cn } from "../ui/utils";

type NavigationItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
};

type NavigationSection = {
  title: string;
  items: NavigationItem[];
};

type WorkspaceSidebarProps = {
  currentAccess: CurrentAccessData;
  isSidebarCollapsed: boolean;
  navSections: NavigationSection[];
  onRefreshAccess: () => Promise<void>;
  onToggleCollapse: () => void;
  onExpand: () => void;
};

export function WorkspaceSidebar({
  currentAccess,
  isSidebarCollapsed,
  navSections,
  onRefreshAccess,
  onToggleCollapse,
  onExpand,
}: WorkspaceSidebarProps) {
  return (
    <aside
      className={cn(
        "relative shrink-0 border-r border-gray-200 bg-white transition-[width] duration-200 ease-out dark:border-[#243a30] dark:bg-[#101916]",
        isSidebarCollapsed ? "w-[4.75rem]" : "w-72",
      )}
    >
      <div className="flex h-full min-h-0 flex-col">
        {!isSidebarCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            data-testid="sidebar-collapse-toggle"
            className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#d5e9df] bg-white text-[#1a4d3a] shadow-sm transition-colors hover:bg-[#f3faf6] dark:border-[#274338] dark:bg-[#16221d] dark:text-[#d8eee5] dark:hover:bg-[#1d2d26]"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Collapse sidebar</span>
          </button>
        )}

        <div
          className={cn(
            "bg-white/95 backdrop-blur dark:bg-[#101916]/95",
            isSidebarCollapsed ? "px-3 py-4" : "border-b border-gray-200 px-3 py-3 dark:border-[#243a30]",
          )}
        >
          <div className={cn("flex gap-2", isSidebarCollapsed ? "justify-center" : "items-center")}>
            <div className={cn("flex min-w-0 items-center gap-3", !isSidebarCollapsed && "pr-12")}>
              {isSidebarCollapsed ? (
                <button
                  type="button"
                  onClick={onExpand}
                  title="Expand sidebar"
                  aria-label="Expand sidebar"
                  data-testid="sidebar-expand-toggle"
                  className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#b8ddcd] bg-[#e4f2eb] text-[#1a4d3a] shadow-[0_10px_24px_rgba(45,139,95,0.14),inset_3px_0_0_0_#2d8b5f] transition-colors hover:bg-[#eef8f2] dark:border-[#2a463b] dark:bg-[#173127] dark:text-[#d7eee5] dark:shadow-[0_10px_24px_rgba(7,14,11,0.35),inset_3px_0_0_0_#2d8b5f] dark:hover:bg-[#1e3c30]"
                >
                  <ChevronRight className="h-5 w-5" />
                  <span className="sr-only">Expand sidebar</span>
                </button>
              ) : (
                <>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1a4d3a] to-[#2d6b4f] text-sm font-semibold text-white shadow-sm dark:from-[#23503e] dark:to-[#356851]">
                    R
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-gray-900 dark:text-[#f4faf7]">RRLMS</div>
                    <div className="text-xs text-gray-500 dark:text-[#9ab8ab]">Workspace</div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
          <div className="flex flex-col gap-6">
            {navSections.map((section, sectionIndex) => (
              <div
                key={section.title}
                className={cn(
                  "space-y-2",
                  isSidebarCollapsed && sectionIndex > 0 && "mt-2 border-t border-gray-100 pt-4 dark:border-[#1f3129]",
                )}
              >
                {!isSidebarCollapsed && (
                  <div className="px-3 pb-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400 dark:text-[#86a295]">
                      {section.title}
                    </p>
                  </div>
                )}

                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        title={item.label}
                        aria-label={item.label}
                        className={({ isActive, isPending }) =>
                          cn(
                            "group flex items-center gap-3 rounded-xl border px-3 py-3 text-sm font-medium outline-none transition-[background-color,border-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-[#2d8b5f]/30",
                            isSidebarCollapsed ? "justify-center px-2" : "justify-start",
                            isActive
                              ? "border-[#b8ddcd] bg-[#e4f2eb] text-[#163b2e] shadow-[inset_3px_0_0_0_#2d8b5f] dark:border-[#325244] dark:bg-[#183126] dark:text-[#e8f4ee]"
                              : isPending
                                ? "border-[#d8ebe2] bg-[#f0f7f3] text-[#1a4d3a] dark:border-[#284339] dark:bg-[#162822] dark:text-[#d8eee5]"
                                : "border-transparent text-gray-700 hover:border-[#dcefe6] hover:bg-[#f6fbf8] hover:text-[#1a4d3a] active:border-[#d8ebe2] active:bg-[#edf7f2] active:text-[#1a4d3a] dark:text-[#cfe2d8] dark:hover:border-[#294239] dark:hover:bg-[#16231e] dark:hover:text-[#eff8f4] dark:active:border-[#294239] dark:active:bg-[#183126]",
                          )
                        }
                      >
                        {({ isActive, isPending }) => (
                          <>
                            <Icon
                              className={cn(
                                "h-5 w-5 shrink-0",
                                isActive || isPending
                                  ? "text-[#2d8b5f]"
                                  : "text-gray-500 transition-colors group-hover:text-[#2d8b5f] group-active:text-[#2d8b5f] dark:text-[#86a295]",
                              )}
                            />
                            <span className={cn("truncate", isSidebarCollapsed && "sr-only")}>
                              {item.label}
                            </span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </nav>

        <div className="border-t border-gray-200 px-3 py-3 dark:border-[#243a30]">
          <SidebarAccountMenu
            actorName={currentAccess.actor.actorName}
            actorEmail={currentAccess.actor.actorEmail}
            actorRole={currentAccess.actor.actorRole}
            isSidebarCollapsed={isSidebarCollapsed}
            onRefreshAccess={onRefreshAccess}
            pendingAgreementCount={currentAccess.pendingAgreements.length}
          />
        </div>
      </div>
    </aside>
  );
}
