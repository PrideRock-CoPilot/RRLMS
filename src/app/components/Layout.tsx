/**
 * Breadcrumbs: src > app > components > Layout
 * Purpose: Render the Layout UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {

// Section: module implementation

  BarChart3,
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
import { Outlet, useLocation } from "react-router";
import { AccessDenied } from "./AccessDenied";
import { Footer } from "./Footer";
import { GenieDrawer } from "./genie/GenieDrawer";
import { WorkspaceSidebar } from "./layout/WorkspaceSidebar";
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
          <WorkspaceSidebar
            currentAccess={currentAccess}
            isSidebarCollapsed={isSidebarCollapsed}
            navSections={navSections}
            onRefreshAccess={loadAccess}
            onToggleCollapse={() => setIsSidebarCollapsed((currentValue) => !currentValue)}
            onExpand={() => setIsSidebarCollapsed(false)}
          />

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
