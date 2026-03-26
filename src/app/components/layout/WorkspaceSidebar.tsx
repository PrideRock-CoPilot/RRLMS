/**
 * Breadcrumbs: src > app > components > layout > WorkspaceSidebar
 * Purpose: Render the shared workspace sidebar used by the main application layout.
 * Public contract: Exports the sidebar shell used by the tracked Layout component.
 */

import type { LucideIcon } from "lucide-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { NavLink } from "react-router";

import { BrandLockup } from "../BrandLockup";
import { BRAND_CSS_VARS } from "../../lib/brand";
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
      style={BRAND_CSS_VARS}
      className={cn(
        "relative shrink-0 border-r border-gray-200 bg-white transition-[width] duration-200 ease-out dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]",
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
            className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[color:var(--brand-border)] bg-white text-[color:var(--brand-primary)] shadow-sm transition-colors hover:bg-[color:var(--brand-surface)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)] dark:hover:bg-[color:var(--dark-hover)]"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Collapse sidebar</span>
          </button>
        )}

        <div
          className={cn(
            "bg-white/95 backdrop-blur dark:bg-[color:var(--dark-bg)]/95",
            isSidebarCollapsed ? "px-3 py-4" : "border-b border-gray-200 px-3 py-3 dark:border-[color:var(--dark-border)]",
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
                  className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[color:var(--brand-border)] bg-[color:var(--brand-surface)] text-[color:var(--brand-primary)] shadow-[0_10px_24px_rgba(0,61,165,0.14),inset_3px_0_0_0_var(--brand-primary)] transition-colors hover:bg-[color:var(--brand-page-alt)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)] dark:shadow-[0_10px_24px_rgba(5,10,30,0.35),inset_3px_0_0_0_#003DA5] dark:hover:bg-[color:var(--dark-hover)]"
                >
                  <ChevronRight className="h-5 w-5" />
                  <span className="sr-only">Expand sidebar</span>
                </button>
              ) : (
                <BrandLockup
                  compact
                  productLabel="Internal workspace"
                  productName="RRLMS Workspace"
                  className="min-w-0"
                />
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
                  isSidebarCollapsed && sectionIndex > 0 && "mt-2 border-t border-gray-100 pt-4 dark:border-[color:var(--dark-border)]",
                )}
              >
                {!isSidebarCollapsed && (
                  <div className="px-3 pb-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400 dark:text-[color:var(--dark-text-muted)]">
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
                            "group flex items-center gap-3 rounded-xl border px-3 py-3 text-sm font-medium outline-none transition-[background-color,border-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-[color:var(--brand-primary)]",
                            isSidebarCollapsed ? "justify-center px-2" : "justify-start",
                            isActive
                              ? "border-[color:var(--brand-border)] bg-[color:var(--brand-surface)] text-[color:var(--brand-ink)] shadow-[inset_3px_0_0_0_var(--brand-primary)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)]"
                              : isPending
                                ? "border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] text-[color:var(--brand-primary)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]"
                                : "border-transparent text-gray-700 hover:border-[color:var(--brand-border)] hover:bg-[color:var(--brand-page-alt)] hover:text-[color:var(--brand-primary)] active:border-[color:var(--brand-border)] active:bg-[color:var(--brand-surface)] active:text-[color:var(--brand-primary)] dark:text-[color:var(--dark-text-secondary)] dark:hover:border-[color:var(--dark-border)] dark:hover:bg-[color:var(--dark-hover)] dark:hover:text-[color:var(--dark-text)] dark:active:border-[color:var(--dark-border)] dark:active:bg-[color:var(--dark-hover)]",
                          )
                        }
                      >
                        {({ isActive, isPending }) => (
                          <>
                            <Icon
                              className={cn(
                                "h-5 w-5 shrink-0",
                                isActive || isPending
                                  ? "text-[color:var(--brand-primary)]"
                                  : "text-gray-500 transition-colors group-hover:text-[color:var(--brand-primary)] group-active:text-[color:var(--brand-primary)] dark:text-[color:var(--dark-text-muted)]",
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

        <div className="border-t border-gray-200 px-3 py-3 dark:border-[color:var(--dark-border)]">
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
