/**
 * Breadcrumbs: src > app > components > layout > layout navigation
 * Purpose: Keep shell navigation metadata and persisted sidebar state outside the main layout component.
 * Public contract: Exports layout navigation constants and the sidebar collapsed-state reader used by Layout.
 */
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  ClipboardList,
  FileText,
  FolderOpen,
  History,
  Inbox,
  LayoutDashboard,
  Mail,
  MessageSquareMore,
  ScrollText,
  Settings,
} from "lucide-react";

export const MAIN_CONTENT_ID = "main-content";
export const SIDEBAR_COLLAPSED_STORAGE_KEY = "rrlms.sidebar-collapsed";

type NavigationItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
};

// Section: shell navigation metadata

export const PRIMARY_NAV_ITEMS: NavigationItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard, end: true },
  { label: "Requests", to: "/requests", icon: MessageSquareMore },
  { label: "Report Catalog", to: "/report-catalog", icon: FolderOpen },
  { label: "Submission Queue", to: "/submission-queue", icon: ClipboardList },
  { label: "Approval Inbox", to: "/approval-inbox", icon: Inbox },
  { label: "Reports", to: "/reports", icon: FileText },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
  { label: "Approval History", to: "/approval-history", icon: History },
  { label: "Audit Log", to: "/audit-log", icon: ScrollText },
];

export const ADMIN_NAV_ITEMS: NavigationItem[] = [
  { label: "Email Templates", to: "/admin/email-templates", icon: Mail },
  { label: "System Configuration", to: "/admin-config", icon: Settings },
];

export function readStoredSidebarCollapsed() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}
