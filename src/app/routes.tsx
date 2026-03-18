import { createBrowserRouter } from "react-router";
import {
  Dashboard,
  ReportCatalog,
  ReportCatalogForm,
  SubmissionQueue,
  SubmissionDetail,
  Reports,
  Analytics,
  ReportsAnalytics,
  ApprovalHistory,
  AuditLog,
  AdminConfig,
  EmailTemplates,
  NotFound,
} from "./pages";
import { Layout } from "./components/Layout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "report-catalog", Component: ReportCatalog },
      { path: "report-catalog/new", Component: ReportCatalogForm },
      { path: "report-catalog/edit/:id", Component: ReportCatalogForm },
      { path: "submission-queue", Component: SubmissionQueue },
      { path: "submission/:id", Component: SubmissionDetail },
      { path: "reports", Component: Reports },
      { path: "analytics", Component: Analytics },
      { path: "reports-analytics", Component: ReportsAnalytics },
      { path: "approval-history", Component: ApprovalHistory },
      { path: "audit-log", Component: AuditLog },
      { path: "admin-config", Component: AdminConfig },
      { path: "admin/email-templates", Component: EmailTemplates },
      { path: "*", Component: NotFound },
    ],
  },
]);