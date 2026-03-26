/**
 * Breadcrumbs: src > app > components > layout > layout access state
 * Purpose: Keep layout access-state shells separate from the authenticated app layout.
 * Public contract: Exports access-state shell components used by Layout when access is unavailable, denied, or restricted.
 */
import type { ReactNode } from "react";

import type { CurrentAccessData } from "../../lib/rrlmsModels";
import { roleLabel } from "../../lib/accessPolicy";
import { BRAND_CSS_VARS } from "../../lib/brand";
import { AccessDenied } from "../AccessDenied";
import { AppShellHeader } from "../AppShellHeader";
import { GlobalActivityIndicator } from "../ui/GlobalActivityIndicator";
import { MAIN_CONTENT_ID } from "./layoutNavigation";

type AccessRequestPayload = {
  business_justification: string;
  requested_role: string | null;
  manager_email: string | null;
};

type AccessRequestSubmit = (payload: AccessRequestPayload) => Promise<void>;

// Section: access-state shell helpers

function LayoutAccessFrame({
  actorName,
  actorDetail,
  children,
}: {
  actorName: string;
  actorDetail: string;
  children: ReactNode;
}) {
  return (
    <div style={BRAND_CSS_VARS} className="flex min-h-screen flex-col bg-[color:var(--brand-page)] dark:bg-[color:var(--dark-bg)]">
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
            <div className="text-right text-sm">
              <div>{actorName}</div>
              <div className="text-xs opacity-80">{actorDetail}</div>
            </div>
          </>
        }
      />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 px-6 py-10 outline-none">
        {children}
      </main>
    </div>
  );
}

export function LayoutAccessUnavailable({
  fallbackAccess,
  accessError,
  onSubmitAccessRequest,
}: {
  fallbackAccess: CurrentAccessData;
  accessError: string;
  onSubmitAccessRequest: AccessRequestSubmit;
}) {
  return (
    <div style={BRAND_CSS_VARS} className="flex min-h-screen items-center justify-center bg-[color:var(--brand-page)] p-6 dark:bg-[color:var(--dark-bg)]">
      <AccessDenied
        actorName={fallbackAccess.actor.actorName}
        actorEmail={fallbackAccess.actor.actorEmail}
        accessRequests={[]}
        title="Access Review Unavailable"
        description="RRLMS could not load your access policy right now. The request workflow is shown below so users still see the correct path for getting access."
        supportMessage={accessError}
        disableRequestForm
        onSubmit={onSubmitAccessRequest}
      />
    </div>
  );
}

export function LayoutAccessDenied({
  currentAccess,
  accessError,
  isAnonymous,
  onSubmitAccessRequest,
}: {
  currentAccess: CurrentAccessData;
  accessError: string;
  isAnonymous: boolean;
  onSubmitAccessRequest: AccessRequestSubmit;
}) {
  return (
    <LayoutAccessFrame actorName={currentAccess.actor.actorName} actorDetail={currentAccess.actor.actorEmail}>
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
            : accessError || undefined
        }
        disableRequestForm={isAnonymous}
        onSubmit={onSubmitAccessRequest}
      />
    </LayoutAccessFrame>
  );
}

export function LayoutAccessRestricted({
  currentAccess,
  accessError,
  pathname,
  minimumRole,
  onSubmitAccessRequest,
}: {
  currentAccess: CurrentAccessData;
  accessError: string;
  pathname: string;
  minimumRole: string;
  onSubmitAccessRequest: AccessRequestSubmit;
}) {
  return (
    <LayoutAccessFrame
      actorName={currentAccess.actor.actorName}
      actorDetail={`${currentAccess.actor.actorRole} / ${currentAccess.actor.actorEmail}`}
    >
      <AccessDenied
        actorName={currentAccess.actor.actorName}
        actorEmail={currentAccess.actor.actorEmail}
        accessRequests={currentAccess.accessRequests}
        title="Restricted Area"
        description={`This route stays closed by default. ${roleLabel(minimumRole)} or higher is required for ${pathname}.`}
        supportMessage={accessError ? `${accessError} Current role: ${currentAccess.actor.actorRole}` : `Current role: ${currentAccess.actor.actorRole}`}
        disableRequestForm
        onSubmit={onSubmitAccessRequest}
      />
    </LayoutAccessFrame>
  );
}
