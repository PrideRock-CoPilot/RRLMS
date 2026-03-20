/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form tabs
 * Purpose: Define the stable tab ids and labels for the report catalog editor.
 * Public contract: Exports the report-catalog form tab metadata used by the page shell and discussion panel.
 */
import {
  Clock,
  Database,
  FileText,
  GitBranch,
  Link as LinkIcon,
  StickyNote,
  Table,
  type LucideIcon,
} from "lucide-react";

export type ReportCatalogFormTabId =
  | "basic"
  | "schedule"
  | "layout"
  | "sql"
  | "workflow"
  | "storage"
  | "notes";

export type ReportCatalogFormTab = {
  id: ReportCatalogFormTabId;
  name: string;
  icon: LucideIcon;
};

export const REPORT_CATALOG_FORM_TABS: ReportCatalogFormTab[] = [
  { id: "basic", name: "Basic Info", icon: FileText },
  { id: "schedule", name: "Schedule & Workflow", icon: Clock },
  { id: "layout", name: "Layout Templates", icon: Table },
  { id: "sql", name: "SQL Query", icon: Database },
  { id: "workflow", name: "Workflow Steps", icon: GitBranch },
  { id: "storage", name: "Storage Links", icon: LinkIcon },
  { id: "notes", name: "Notes", icon: StickyNote },
];

export function getReportCatalogFormTabName(tabId: string): string {
  return (
    REPORT_CATALOG_FORM_TABS.find((tab) => tab.id === tabId)?.name ?? "General"
  );
}
