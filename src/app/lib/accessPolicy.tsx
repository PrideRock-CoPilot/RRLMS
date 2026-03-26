/**
 * Breadcrumbs: src > app > lib > accessPolicy
 * Purpose: Provide the accessPolicy shared module used across the application.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { createContext, useContext, type ReactNode } from "react";

import type { CurrentAccessData } from "./rrlmsModels";
import { ROLE_PRIORITY } from "./domain";

type AccessRule = {
  matches: (pathname: string) => boolean;
  minimumRole: string | null;
};

export type PathAccessDecision = {
  allowed: boolean;
  minimumRole: string | null;
  requiresLogin: boolean;
};

const CurrentAccessContext = createContext<CurrentAccessData | null>(null);

const PATH_RULES: AccessRule[] = [
  { matches: (pathname) => pathname === "/report-catalog/new", minimumRole: "ADMIN" },
  { matches: (pathname) => pathname.startsWith("/report-catalog/edit/"), minimumRole: "ADMIN" },
  { matches: (pathname) => pathname === "/admin-config", minimumRole: "ADMIN" },
  { matches: (pathname) => pathname === "/admin/email-templates", minimumRole: "ADMIN" },
  { matches: (pathname) => pathname === "/approval-history", minimumRole: "MANAGER" },
  { matches: (pathname) => pathname === "/audit-log", minimumRole: "ADMIN" },
  { matches: (pathname) => pathname === "/reports", minimumRole: "MANAGER" },
  { matches: (pathname) => pathname === "/analytics", minimumRole: "MANAGER" },
  { matches: (pathname) => pathname === "/reports-analytics", minimumRole: "MANAGER" },
  { matches: (pathname) => pathname === "/help/demo/fullscreen", minimumRole: null },
  { matches: (pathname) => pathname === "/help", minimumRole: null },
  { matches: (pathname) => pathname === "/requests", minimumRole: "ANALYST" },
  { matches: (pathname) => pathname === "/report-catalog", minimumRole: "ANALYST" },
  { matches: (pathname) => pathname === "/submission-queue", minimumRole: "ANALYST" },
  { matches: (pathname) => pathname === "/approval-inbox", minimumRole: "ANALYST" },
  { matches: (pathname) => pathname.startsWith("/submission/"), minimumRole: "ANALYST" },
  { matches: (pathname) => pathname === "/", minimumRole: null },
];

function normalizePathname(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export function CurrentAccessProvider({
  value,
  children,
}: {
  value: CurrentAccessData;
  children: ReactNode;
}) {
  return (
    <CurrentAccessContext.Provider value={value}>
      {children}
    </CurrentAccessContext.Provider>
  );
}

export function useCurrentAccess() {
  return useContext(CurrentAccessContext);
}

export function hasMinimumRole(role: string, minimumRole: string | null) {
  if (!minimumRole) {
    return true;
  }
  return (ROLE_PRIORITY[role] ?? -1) >= (ROLE_PRIORITY[minimumRole] ?? Number.MAX_SAFE_INTEGER);
}

export function getPathAccessDecision(
  access: CurrentAccessData | null,
  pathname: string,
): PathAccessDecision {
  const normalizedPath = normalizePathname(pathname);
  const rule = PATH_RULES.find((entry) => entry.matches(normalizedPath));
  const minimumRole = rule?.minimumRole ?? null;
  const requiresLogin = true;

  if (!access) {
    return { allowed: false, minimumRole, requiresLogin };
  }

  if (access.actor.authMode === "anonymous" || !access.actor.hasAccess) {
    return { allowed: false, minimumRole, requiresLogin };
  }

  return {
    allowed: hasMinimumRole(access.actor.actorRole, minimumRole),
    minimumRole,
    requiresLogin,
  };
}

export function roleLabel(role: string | null) {
  if (!role) {
    return "access";
  }
  return role.replaceAll("_", " ").toLowerCase();
}
