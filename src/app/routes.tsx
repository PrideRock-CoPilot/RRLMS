/**
 * Breadcrumbs: src > app > routes
 * Purpose: Implement the routes module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { ComponentType } from "react";
import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { finishTrackedActivity, startTrackedActivity } from "./lib/activityStore";
import type { ActivityScenario } from "./lib/activityTypes";
import { ErrorPage } from "./pages/ErrorPage";

// Section: route lazy loading

function lazyComponent<TModule extends Record<string, unknown>>(
  loader: () => Promise<TModule>,
  exportName: keyof TModule,
  metadata: {
    label: string;
    scenario: ActivityScenario;
    cacheKey: string;
  },
) {
  return async () => {
    const activityId = startTrackedActivity({
      kind: "page-load",
      scenario: metadata.scenario,
      label: metadata.label,
      cacheKey: metadata.cacheKey,
    });

    try {
      const module = await loader();
      return {
        Component: module[exportName] as ComponentType,
      };
    } finally {
      finishTrackedActivity(activityId);
    }
  };
}

// Section: browser routes

export const router = createBrowserRouter([
  {
    path: "/studio/video",
    errorElement: <ErrorPage />,
    lazy: lazyComponent(() => import("./pages/VideoStudio"), "VideoStudio", {
      label: "Loading video studio...",
      scenario: "dashboard",
      cacheKey: "route:/studio/video",
    }),
  },
  {
    path: "/studio/help-demo",
    errorElement: <ErrorPage />,
    lazy: lazyComponent(() => import("./pages/HelpDemoStudio"), "HelpDemoStudio", {
      label: "Loading demo studio...",
      scenario: "dashboard",
      cacheKey: "route:/studio/help-demo",
    }),
  },
  {
    path: "/studio/help-demo/capture",
    errorElement: <ErrorPage />,
    lazy: lazyComponent(() => import("./pages/HelpDemoStudioCapture"), "HelpDemoStudioCapture", {
      label: "Loading studio capture runtime...",
      scenario: "dashboard",
      cacheKey: "route:/studio/help-demo/capture",
    }),
  },
  {
    path: "/help/demo/presentation",
    errorElement: <ErrorPage />,
    lazy: lazyComponent(() => import("./pages/HelpDemoPresentation"), "HelpDemoPresentation", {
      label: "Loading presentation runtime...",
      scenario: "dashboard",
      cacheKey: "route:/help/demo/presentation",
    }),
  },
  {
    path: "/",
    Component: Layout,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        lazy: lazyComponent(() => import("./pages/Dashboard"), "Dashboard", {
          label: "Loading dashboard page...",
          scenario: "dashboard",
          cacheKey: "route:/",
        }),
      },
      {
        path: "help",
        lazy: lazyComponent(() => import("./pages/HelpCenter"), "HelpCenter", {
          label: "Loading help center...",
          scenario: "dashboard",
          cacheKey: "route:/help",
        }),
      },
      {
        path: "help/demo/fullscreen",
        lazy: lazyComponent(() => import("./pages/HelpDemoFullscreen"), "HelpDemoFullscreen", {
          label: "Loading immersive help demo...",
          scenario: "dashboard",
          cacheKey: "route:/help/demo/fullscreen",
        }),
      },
      {
        path: "requests",
        lazy: lazyComponent(() => import("./pages/Requests"), "Requests", {
          label: "Loading requests page...",
          scenario: "requests",
          cacheKey: "route:/requests",
        }),
      },
      {
        path: "report-catalog",
        lazy: lazyComponent(() => import("./pages/ReportCatalog"), "ReportCatalog", {
          label: "Loading report catalog page...",
          scenario: "catalog",
          cacheKey: "route:/report-catalog",
        }),
      },
      {
        path: "report-catalog/new",
        lazy: lazyComponent(
          () => import("./pages/ReportCatalogForm"),
          "ReportCatalogForm",
          {
            label: "Loading report configuration page...",
            scenario: "catalog",
            cacheKey: "route:/report-catalog/new",
          },
        ),
      },
      {
        path: "report-catalog/edit/:id",
        lazy: lazyComponent(
          () => import("./pages/ReportCatalogForm"),
          "ReportCatalogForm",
          {
            label: "Loading report configuration page...",
            scenario: "catalog",
            cacheKey: "route:/report-catalog/edit",
          },
        ),
      },
      {
        path: "submission-queue",
        lazy: lazyComponent(() => import("./pages/SubmissionQueue"), "SubmissionQueue", {
          label: "Loading submission queue page...",
          scenario: "submission",
          cacheKey: "route:/submission-queue",
        }),
      },
      {
        path: "approval-inbox",
        lazy: lazyComponent(() => import("./pages/ApprovalInbox"), "ApprovalInbox", {
          label: "Loading approval inbox page...",
          scenario: "approval",
          cacheKey: "route:/approval-inbox",
        }),
      },
      {
        path: "submission/:id",
        lazy: lazyComponent(() => import("./pages/SubmissionDetail"), "SubmissionDetail", {
          label: "Loading submission detail page...",
          scenario: "submission",
          cacheKey: "route:/submission/:id",
        }),
      },
      {
        path: "reports",
        lazy: lazyComponent(() => import("./pages/Reports"), "Reports", {
          label: "Loading reports page...",
          scenario: "analytics",
          cacheKey: "route:/reports",
        }),
      },
      {
        path: "analytics",
        lazy: lazyComponent(() => import("./pages/Analytics"), "Analytics", {
          label: "Loading analytics page...",
          scenario: "analytics",
          cacheKey: "route:/analytics",
        }),
      },
      {
        path: "reports-analytics",
        lazy: lazyComponent(
          () => import("./pages/ReportsAnalytics"),
          "ReportsAnalytics",
          {
            label: "Loading analytics page...",
            scenario: "analytics",
            cacheKey: "route:/reports-analytics",
          },
        ),
      },
      {
        path: "approval-history",
        lazy: lazyComponent(
          () => import("./pages/ApprovalHistory"),
          "ApprovalHistory",
          {
            label: "Loading approval history page...",
            scenario: "approval",
            cacheKey: "route:/approval-history",
          },
        ),
      },
      {
        path: "audit-log",
        lazy: lazyComponent(() => import("./pages/AuditLog"), "AuditLog", {
          label: "Loading audit log page...",
          scenario: "admin",
          cacheKey: "route:/audit-log",
        }),
      },
      {
        path: "admin-config",
        lazy: lazyComponent(() => import("./pages/AdminConfig"), "AdminConfig", {
          label: "Loading admin configuration page...",
          scenario: "admin",
          cacheKey: "route:/admin-config",
        }),
      },
      {
        path: "admin/email-templates",
        lazy: lazyComponent(() => import("./pages/EmailTemplates"), "EmailTemplates", {
          label: "Loading email templates page...",
          scenario: "admin",
          cacheKey: "route:/admin/email-templates",
        }),
      },
      {
        path: "*",
        lazy: lazyComponent(() => import("./pages/NotFound"), "NotFound", {
          label: "Loading page...",
          scenario: "dashboard",
          cacheKey: "route:*",
        }),
      },
    ],
  },
]);
