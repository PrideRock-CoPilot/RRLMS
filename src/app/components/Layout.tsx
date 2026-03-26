/**
 * Breadcrumbs: src > app > components > Layout
 * Purpose: Render the Layout UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Outlet, useLocation } from "react-router";
import { AppShellHeader } from "./AppShellHeader";
import { Footer } from "./Footer";
import { GenieDrawer } from "./genie/GenieDrawer";
import {
  LayoutAccessDenied,
  LayoutAccessRestricted,
  LayoutAccessUnavailable,
} from "./layout/LayoutAccessState";
import {
  ADMIN_NAV_ITEMS,
  MAIN_CONTENT_ID,
  PRIMARY_NAV_ITEMS,
  readStoredSidebarCollapsed,
  SIDEBAR_COLLAPSED_STORAGE_KEY,
} from "./layout/layoutNavigation";
import { WorkspaceSidebar } from "./layout/WorkspaceSidebar";
import { Toaster } from "./ui/sonner";
import { UserAgreementModal } from "./UserAgreementModal";
import { GlobalActivityIndicator } from "./ui/GlobalActivityIndicator";
import { PageWalkthroughLauncher } from "../features/help-guide/PageWalkthroughLauncher";
import { TrainingModeOverlay } from "../features/help-guide/training/TrainingModeOverlay";
import { createFallbackAccessSnapshot, fetchCurrentAccessSnapshot } from "../lib/accessBootstrap";
import { submitAccessRequest, acceptUserAgreement } from "../lib/rrlmsApi";
import type { CurrentAccessData } from "../lib/rrlmsModels";
import {
  CurrentAccessProvider,
  getPathAccessDecision,
} from "../lib/accessPolicy";
import { setCurrentActorScope } from "../lib/activitySession";
import { BRAND_CSS_VARS } from "../lib/brand";
import { useStartupData } from "../lib/startupData";
import { useTrackedCachedResource } from "../lib/useTrackedCachedResource";
import { LoadingScreen } from "./ui/LoadingScreen";
import { cn } from "./ui/utils";

// Section: module implementation

export function Layout() {
  const location = useLocation();
  const isImmersiveHelpDemoRoute = location.pathname === "/help/demo/fullscreen";
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(readStoredSidebarCollapsed);
  const [isGenieOpen, setIsGenieOpen] = useState(false);
  const [isAgreementSubmitting, setIsAgreementSubmitting] = useState(false);
  const { access: startupAccess } = useStartupData();
  const accessResource = useTrackedCachedResource<CurrentAccessData>({
    cacheKey: "access:current",
    scenario: "access",
    label: "Loading access policy...",
    load: async () => fetchCurrentAccessSnapshot(),
    resolveActorScope: (snapshot) => snapshot.actor.actorEmail,
    initialData: startupAccess ?? undefined,
  });
  const currentAccess = accessResource.data ?? null;
  const isAccessLoading = accessResource.isLoading;
  const accessError = accessResource.errorMessage;
  const fallbackAccess = createFallbackAccessSnapshot();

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
    if (!currentAccess) {
      return;
    }
    setCurrentActorScope(currentAccess.actor.actorEmail);
  }, [currentAccess]);

  useEffect(() => {
    if (isImmersiveHelpDemoRoute || typeof document === "undefined") {
      return;
    }

    const activeElement = document.activeElement as HTMLElement | null;
    const shouldMoveFocus =
      !activeElement
      || activeElement === document.body
      || activeElement.closest("header, nav, aside") !== null;

    if (!shouldMoveFocus) {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      const mainContent = document.getElementById(MAIN_CONTENT_ID);
      mainContent?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [isImmersiveHelpDemoRoute, location.pathname]);

  async function handleSubmitAccessRequest(payload: {
    business_justification: string;
    requested_role: string | null;
    manager_email: string | null;
  }) {
    await submitAccessRequest(payload);
    await accessResource.refresh({ preserveData: true });
  }

  async function handleAcceptAgreement() {
    const agreement = currentAccess?.pendingAgreements[0];
    if (!agreement) {
      return;
    }

    setIsAgreementSubmitting(true);
    try {
      await acceptUserAgreement(agreement.id);
      await accessResource.refresh({ preserveData: true });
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
    return (
      <LoadingScreen
        message="Loading access policy..."
        minHeight="100vh"
        scenario="access"
        quoteSeed="access:current"
      />
    );
  }

  if (accessError && !currentAccess) {
    return (
      <LayoutAccessUnavailable
        fallbackAccess={fallbackAccess}
        accessError={accessError}
        onSubmitAccessRequest={handleSubmitAccessRequest}
      />
    );
  }

  if (currentAccess && (currentAccess.actor.authMode === "anonymous" || !currentAccess.actor.hasAccess)) {
    return (
      <LayoutAccessDenied
        currentAccess={currentAccess}
        accessError={accessError}
        isAnonymous={currentAccess.actor.authMode === "anonymous"}
        onSubmitAccessRequest={handleSubmitAccessRequest}
      />
    );
  }

  if (currentAccess && !pathAccess.allowed) {
    return (
      <LayoutAccessRestricted
        currentAccess={currentAccess}
        accessError={accessError}
        pathname={location.pathname}
        minimumRole={pathAccess.minimumRole}
        onSubmitAccessRequest={handleSubmitAccessRequest}
      />
    );
  }

  if (!currentAccess) {
    return (
      <LoadingScreen
        message="Loading access policy..."
        minHeight="100vh"
        scenario="access"
        quoteSeed="access:current"
      />
    );
  }

  if (isImmersiveHelpDemoRoute) {
    return (
      <CurrentAccessProvider value={currentAccess}>
        <div
          style={BRAND_CSS_VARS}
          className="min-h-screen bg-[color:var(--brand-page)] dark:bg-[color:var(--dark-bg)]"
        >
          <Outlet />

          {currentAccess.pendingAgreements.length > 0 ? (
            <UserAgreementModal
              agreement={currentAccess.pendingAgreements[0]}
              onAccept={handleAcceptAgreement}
              isSubmitting={isAgreementSubmitting}
            />
          ) : null}
        </div>
      </CurrentAccessProvider>
    );
  }

  return (
    <CurrentAccessProvider value={currentAccess}>
      <div
        style={BRAND_CSS_VARS}
        className="flex min-h-screen flex-col bg-[color:var(--brand-page)] dark:bg-[color:var(--dark-bg)]"
      >
        <a
          href={`#${MAIN_CONTENT_ID}`}
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[color:var(--brand-ink)]"
        >
          Skip to main content
        </a>
        <AppShellHeader
          rightContent={
            <>
              <GlobalActivityIndicator />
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
                aria-controls="genie-panel"
                aria-expanded={isGenieOpen}
              >
                <Sparkles className="h-4 w-4" />
              </button>
            </>
          }
        />

        <div className="flex min-h-0 flex-1">
          <WorkspaceSidebar
            currentAccess={currentAccess}
            isSidebarCollapsed={isSidebarCollapsed}
            navSections={navSections}
            onRefreshAccess={() => {
              void accessResource.refresh({ preserveData: true });
            }}
            onToggleCollapse={() => setIsSidebarCollapsed((currentValue) => !currentValue)}
            onExpand={() => setIsSidebarCollapsed(false)}
          />

          <div
            className={cn(
              "flex min-w-0 flex-1 flex-col transition-[padding-right] duration-200 ease-out",
              isGenieOpen && "xl:pr-[34rem]",
            )}
          >
            <div className="relative min-h-0 flex-1">
              <PageWalkthroughLauncher isShiftedForGenie={isGenieOpen} />
              <main
                id={MAIN_CONTENT_ID}
                tabIndex={-1}
                className="h-full min-h-0 overflow-auto outline-none"
              >
                <Outlet />
              </main>
            </div>
            <Footer />
          </div>
        </div>

        <TrainingModeOverlay isShiftedForGenie={isGenieOpen} />

        {currentAccess && currentAccess.pendingAgreements.length > 0 ? (
          <UserAgreementModal
            agreement={currentAccess.pendingAgreements[0]}
            onAccept={handleAcceptAgreement}
            isSubmitting={isAgreementSubmitting}
          />
        ) : null}

        <GenieDrawer isOpen={isGenieOpen} onClose={() => setIsGenieOpen(false)} />
        <Toaster />
      </div>
    </CurrentAccessProvider>
  );
}
