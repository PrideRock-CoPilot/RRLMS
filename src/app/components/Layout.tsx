import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  FolderOpen,
  History,
  Inbox,
  LayoutDashboard,
  Mail,
  ScrollText,
  Settings,
  Sparkles,
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router";
import { AccessDenied } from "./AccessDenied";
import { Footer } from "./Footer";
import { GenieDrawer } from "./genie/GenieDrawer";
import { SidebarAccountMenu } from "./layout/SidebarAccountMenu";
import { UserAgreementModal } from "./UserAgreementModal";
import { ApiRequestError } from "../lib/api";
import { fetchCurrentAccess, submitAccessRequest, acceptUserAgreement } from "../lib/rrlmsApi";
import type { CurrentAccessData } from "../lib/rrlmsModels";
import {
  CurrentAccessProvider,
  getPathAccessDecision,
  roleLabel,
} from "../lib/accessPolicy";
import { LoadingScreen } from "./ui/LoadingScreen";
import { cn } from "./ui/utils";

const SIDEBAR_COLLAPSED_STORAGE_KEY = "rrlms.sidebar-collapsed";

type NavigationItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
};

const PRIMARY_NAV_ITEMS: NavigationItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard, end: true },
  { label: "Report Catalog", to: "/report-catalog", icon: FolderOpen },
  { label: "Submission Queue", to: "/submission-queue", icon: ClipboardList },
  { label: "Approval Inbox", to: "/approval-inbox", icon: Inbox },
  { label: "Reports", to: "/reports", icon: FileText },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
  { label: "Approval History", to: "/approval-history", icon: History },
  { label: "Audit Log", to: "/audit-log", icon: ScrollText },
];

const ADMIN_NAV_ITEMS: NavigationItem[] = [
  { label: "Email Templates", to: "/admin/email-templates", icon: Mail },
  { label: "System Configuration", to: "/admin-config", icon: Settings },
];

function readStoredSidebarCollapsed() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

const FALLBACK_ACCESS_SNAPSHOT: CurrentAccessData = {
  actor: {
    actorName: "Databricks User",
    actorEmail: "identity unavailable",
    actorRole: "REQUESTER",
    authMode: "anonymous",
    hasAccess: false,
    directoryGroups: [],
  },
  pendingAgreements: [],
  accessRequests: [],
};

export function Layout() {
  const location = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(readStoredSidebarCollapsed);
  const [isGenieOpen, setIsGenieOpen] = useState(false);
  const [currentAccess, setCurrentAccess] = useState<CurrentAccessData | null>(null);
  const [isAccessLoading, setIsAccessLoading] = useState(true);
  const [accessError, setAccessError] = useState("");
  const [isAgreementSubmitting, setIsAgreementSubmitting] = useState(false);

  async function loadAccess() {
    setIsAccessLoading(true);
    try {
      const snapshot = await fetchCurrentAccess();
      setCurrentAccess(snapshot);
      setAccessError("");
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 404) {
        setCurrentAccess(FALLBACK_ACCESS_SNAPSHOT);
        setAccessError("");
        return;
      }
      setAccessError(error instanceof Error ? error.message : "Unable to load access information.");
    } finally {
      setIsAccessLoading(false);
    }
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SIDEBAR_COLLAPSED_STORAGE_KEY,
        String(isSidebarCollapsed),
      );
    } catch {
      // Ignore storage failures and keep the current session state in memory.
    }
  }, [isSidebarCollapsed]);

  useEffect(() => {
    void loadAccess();
  }, []);

  async function handleSubmitAccessRequest(payload: {
    business_justification: string;
    requested_role: string | null;
    manager_email: string | null;
  }) {
    await submitAccessRequest(payload);
    await loadAccess();
  }

  async function handleAcceptAgreement() {
    const agreement = currentAccess?.pendingAgreements[0];
    if (!agreement) {
      return;
    }

    setIsAgreementSubmitting(true);
    try {
      await acceptUserAgreement(agreement.id);
      await loadAccess();
    } finally {
      setIsAgreementSubmitting(false);
    }
  }

  const pathAccess = getPathAccessDecision(currentAccess, location.pathname);
  const navSections = [
    { title: "Workspace", items: PRIMARY_NAV_ITEMS },
    { title: "Admin", items: ADMIN_NAV_ITEMS },
  ]
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => getPathAccessDecision(currentAccess, item.to).allowed),
    }))
    .filter((section) => section.items.length > 0);

  if (isAccessLoading) {
    return <LoadingScreen message="Loading access policy..." minHeight="100vh" />;
  }

  if (accessError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#e8f3ee] p-6 dark:bg-[#0e1714]">
        <AccessDenied
          actorName={currentAccess?.actor.actorName ?? "Databricks User"}
          actorEmail={currentAccess?.actor.actorEmail ?? "identity unavailable"}
          accessRequests={currentAccess?.accessRequests ?? []}
          title="Access Review Unavailable"
          description="RRLMS could not load your access policy right now. The request workflow is shown below so users still see the correct path for getting access."
          supportMessage={accessError}
          disableRequestForm
          onSubmit={handleSubmitAccessRequest}
        />
      </div>
    );
  }

  if (currentAccess && (currentAccess.actor.authMode === "anonymous" || !currentAccess.actor.hasAccess)) {
    const isAnonymous = currentAccess.actor.authMode === "anonymous";
    return (
      <div className="flex min-h-screen flex-col bg-[#e8f3ee] dark:bg-[#0e1714]">
        <header className="flex items-center justify-between bg-gradient-to-r from-[#1a4d3a] to-[#2d6b4f] px-6 py-3 text-white dark:from-[#123528] dark:to-[#1f4d3b]">
          <div>
            <h1 className="text-xl font-semibold">RRLMS</h1>
            <p className="text-xs opacity-90">Regulatory Reporting Lifecycle Management System</p>
          </div>
          <div className="text-right text-sm">
            <div>{currentAccess.actor.actorName}</div>
            <div className="text-xs opacity-80">{currentAccess.actor.actorEmail}</div>
          </div>
        </header>

        <main className="flex-1 px-6 py-10">
          <AccessDenied
            actorName={currentAccess.actor.actorName}
            actorEmail={currentAccess.actor.actorEmail}
            accessRequests={currentAccess.accessRequests}
            title={isAnonymous ? "Databricks Login Required" : "Access Denied"}
            description={
              isAnonymous
                ? "RRLMS is closed by default when login is required. Sign in with your Databricks-managed identity first, then request access if you still do not have an active role assignment."
                : "Your Databricks identity is authenticated, but no active RRLMS role assignment was found for you or your groups. Submit a request below and an administrator can review it."
            }
            supportMessage={
              isAnonymous
                ? "Access request submission is disabled until a valid Databricks user context is present."
                : undefined
            }
            disableRequestForm={isAnonymous}
            onSubmit={handleSubmitAccessRequest}
          />
        </main>
      </div>
    );
  }

  if (currentAccess && !pathAccess.allowed) {
    return (
      <div className="flex min-h-screen flex-col bg-[#e8f3ee] dark:bg-[#0e1714]">
        <header className="flex items-center justify-between bg-gradient-to-r from-[#1a4d3a] to-[#2d6b4f] px-6 py-3 text-white dark:from-[#123528] dark:to-[#1f4d3b]">
          <div>
            <h1 className="text-xl font-semibold">RRLMS</h1>
            <p className="text-xs opacity-90">Regulatory Reporting Lifecycle Management System</p>
          </div>
          <div className="text-right text-sm">
            <div>{currentAccess.actor.actorName}</div>
            <div className="text-xs opacity-80">
              {currentAccess.actor.actorRole} / {currentAccess.actor.actorEmail}
            </div>
          </div>
        </header>

        <main className="flex-1 px-6 py-10">
          <AccessDenied
            actorName={currentAccess.actor.actorName}
            actorEmail={currentAccess.actor.actorEmail}
            accessRequests={currentAccess.accessRequests}
            title="Restricted Area"
            description={`This route stays closed by default. ${roleLabel(pathAccess.minimumRole)} or higher is required for ${location.pathname}.`}
            supportMessage={`Current role: ${currentAccess.actor.actorRole}`}
            disableRequestForm
            onSubmit={handleSubmitAccessRequest}
          />
        </main>
      </div>
    );
  }

  if (!currentAccess) {
    return <LoadingScreen message="Loading access policy..." minHeight="100vh" />;
  }

  return (
    <CurrentAccessProvider value={currentAccess}>
      <div className="flex min-h-screen flex-col bg-[#e8f3ee] dark:bg-[#0e1714]">
        <header className="flex items-center justify-between bg-gradient-to-r from-[#1a4d3a] to-[#2d6b4f] px-6 py-3 text-white dark:from-[#123528] dark:to-[#1f4d3b]">
          <div>
            <h1 className="text-xl font-semibold">RRLMS</h1>
            <p className="text-xs opacity-90">Regulatory Reporting Lifecycle Management System</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsGenieOpen((currentValue) => !currentValue)}
              data-testid="genie-toggle"
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 text-white transition-colors",
                isGenieOpen ? "bg-white/20" : "bg-white/10 hover:bg-white/15",
              )}
              title={isGenieOpen ? "Close Genie panel" : "Open Genie panel"}
              aria-label={isGenieOpen ? "Close Genie panel" : "Open Genie panel"}
              aria-expanded={isGenieOpen}
            >
              <Sparkles className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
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
                  onClick={() => setIsSidebarCollapsed((currentValue) => !currentValue)}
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
                <div
                  className={cn(
                    "flex gap-2",
                    isSidebarCollapsed ? "justify-center" : "items-center",
                  )}
                >
                  <div
                    className={cn(
                      "flex min-w-0 items-center gap-3",
                      !isSidebarCollapsed && "pr-12",
                    )}
                  >
                    {isSidebarCollapsed ? (
                      <button
                        type="button"
                        onClick={() => setIsSidebarCollapsed(false)}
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
                  onRefreshAccess={loadAccess}
                  pendingAgreementCount={currentAccess.pendingAgreements.length}
                />
              </div>
            </div>
          </aside>

          <div
            className={cn(
              "flex min-w-0 flex-1 flex-col transition-[padding-right] duration-200 ease-out",
              isGenieOpen && "xl:pr-[34rem]",
            )}
          >
            <main className="min-h-0 flex-1 overflow-auto">
              <Outlet />
            </main>
            <Footer />
          </div>
        </div>

        {currentAccess && currentAccess.pendingAgreements.length > 0 ? (
          <UserAgreementModal
            agreement={currentAccess.pendingAgreements[0]}
            onAccept={handleAcceptAgreement}
            isSubmitting={isAgreementSubmitting}
          />
        ) : null}

        <GenieDrawer isOpen={isGenieOpen} onClose={() => setIsGenieOpen(false)} />
      </div>
    </CurrentAccessProvider>
  );
}
