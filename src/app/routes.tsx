/**
 * Breadcrumbs: src > app > routes
 * Purpose: Implement the routes module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { ComponentType } from "react";
import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { ErrorPage } from "./pages/ErrorPage";

function lazyComponent<TModule extends Record<string, unknown>>(
  loader: () => Promise<TModule>,
  exportName: keyof TModule,
) {
  return async () => {
    const module = await loader();
    return {
      Component: module[exportName] as ComponentType,
    };
  };
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        lazy: lazyComponent(() => import("./pages/Dashboard"), "Dashboard"),
      },
      {
        path: "report-catalog",
        lazy: lazyComponent(() => import("./pages/ReportCatalog"), "ReportCatalog"),
      },
      {
        path: "report-catalog/new",
        lazy: lazyComponent(
          () => import("./pages/ReportCatalogForm"),
          "ReportCatalogForm",
        ),
      },
      {
        path: "report-catalog/edit/:id",
        lazy: lazyComponent(
          () => import("./pages/ReportCatalogForm"),
          "ReportCatalogForm",
        ),
      },
      {
        path: "submission-queue",
        lazy: lazyComponent(() => import("./pages/SubmissionQueue"), "SubmissionQueue"),
      },
      {
        path: "approval-inbox",
        lazy: lazyComponent(() => import("./pages/ApprovalInbox"), "ApprovalInbox"),
      },
      {
        path: "submission/:id",
        lazy: lazyComponent(() => import("./pages/SubmissionDetail"), "SubmissionDetail"),
      },
      {
        path: "reports",
        lazy: lazyComponent(() => import("./pages/Reports"), "Reports"),
      },
      {
        path: "analytics",
        lazy: lazyComponent(() => import("./pages/Analytics"), "Analytics"),
      },
      {
        path: "reports-analytics",
        lazy: lazyComponent(
          () => import("./pages/ReportsAnalytics"),
          "ReportsAnalytics",
        ),
      },
      {
        path: "approval-history",
        lazy: lazyComponent(
          () => import("./pages/ApprovalHistory"),
          "ApprovalHistory",
        ),
      },
      {
        path: "audit-log",
        lazy: lazyComponent(() => import("./pages/AuditLog"), "AuditLog"),
      },
      {
        path: "admin-config",
        lazy: lazyComponent(() => import("./pages/AdminConfig"), "AdminConfig"),
      },
      {
        path: "admin/email-templates",
        lazy: lazyComponent(() => import("./pages/EmailTemplates"), "EmailTemplates"),
      },
      {
        path: "*",
        lazy: lazyComponent(() => import("./pages/NotFound"), "NotFound"),
      },
    ],
  },
]);
