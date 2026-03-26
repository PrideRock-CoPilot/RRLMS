/**
 * Breadcrumbs: tests > e2e > support > production readiness coverage
 * Purpose: Keep the production-readiness route inventory and layout assertions out of the spec body.
 * Public contract: Exports route definitions plus small helpers for option selection and overlap checks.
 */

import { expect, type Locator, type Page } from "@playwright/test";

import type { RouteReviewOptions } from "./certificationEvidence";

export type ProductionCoverageRoute = RouteReviewOptions & {
  path: string;
};

export function buildShellCoverageRoutes(page: Page): ProductionCoverageRoute[] {
  return [
    {
      path: "/",
      headingName: "Dashboard",
      screenshotSlug: "production-dashboard",
      criticalLocators: [
        page.getByRole("heading", { name: "My Pending Approvals" }).first(),
        page.getByRole("heading", { name: "Upcoming Deadlines" }).first(),
      ],
    },
    {
      path: "/help",
      headingName: "Documentation, walkthroughs, and training",
      screenshotSlug: "production-help-center",
      criticalLocators: [
        page.getByRole("tab", { name: "Walkthroughs" }),
        page.getByRole("tab", { name: "Narrated Demo" }),
      ],
    },
    {
      path: "/requests",
      headingName: "Requests",
      screenshotSlug: "production-requests",
      criticalLocators: [
        page.getByTestId("requests-list-card"),
        page.getByTestId("requests-create-card"),
      ],
    },
    {
      path: "/report-catalog",
      headingName: "Report Catalog",
      screenshotSlug: "production-report-catalog",
      criticalLocators: [
        page.getByPlaceholder("Search by report, ID, payor, state, or regulatory body..."),
      ],
    },
    {
      path: "/submission-queue",
      headingName: "Submission Queue",
      screenshotSlug: "production-submission-queue",
      criticalLocators: [
        page.getByPlaceholder("Search by submission, report, owner, or current step..."),
      ],
    },
    {
      path: "/approval-inbox",
      headingName: "Approval Inbox",
      screenshotSlug: "production-approval-inbox",
      criticalLocators: [
        page.getByPlaceholder("Search by submission, report, step, or approver..."),
      ],
    },
    {
      path: "/reports",
      headingName: "Submission Status Overview",
      screenshotSlug: "production-reports",
      criticalLocators: [
        page.getByRole("button", { name: "Compliance Performance" }),
        page.getByRole("checkbox", { name: "Medicaid" }),
      ],
    },
    {
      path: "/analytics",
      headingName: "Analytics (FR-7)",
      screenshotSlug: "production-analytics",
      criticalLocators: [
        page.locator("button:has-text('Export CSV')").first(),
        page.getByRole("heading", { name: "Export Job Center" }),
      ],
    },
    {
      path: "/reports-analytics",
      headingName: "Analytics (FR-7)",
      screenshotSlug: "production-analytics-alias",
      criticalLocators: [page.locator("button:has-text('Export CSV')").first()],
    },
    {
      path: "/approval-history",
      headingName: "Approval History",
      screenshotSlug: "production-approval-history",
      criticalLocators: [
        page.getByPlaceholder("Search by submission, report, or approver..."),
      ],
    },
    {
      path: "/audit-log",
      headingName: "Audit Log",
      screenshotSlug: "production-audit-log",
      criticalLocators: [page.getByText("Total Events").first()],
    },
    {
      path: "/admin/email-templates",
      headingName: "Email Templates",
      screenshotSlug: "production-email-templates",
      criticalLocators: [page.getByRole("button", { name: "Create Template" })],
    },
    {
      path: "/admin-config",
      headingName: "Admin Configuration",
      screenshotSlug: "production-admin-config",
      criticalLocators: [
        page.getByRole("button", { name: "Dropdown Values", exact: true }),
        page.getByRole("button", { name: "Operations", exact: true }),
      ],
    },
  ];
}

export function buildStandaloneCoverageRoutes(page: Page): ProductionCoverageRoute[] {
  return [
    {
      path: "/help/demo/fullscreen",
      headingName: "Master product presentation",
      screenshotSlug: "production-help-demo-fullscreen",
      criticalLocators: [
        page.getByTestId("help-demo-video-player"),
        page.getByRole("link", { name: "Back to Help Center" }),
      ],
    },
    {
      path: "/help/demo/presentation",
      headingName: "Deterministic Demo Timeline",
      screenshotSlug: "production-help-demo-presentation",
      criticalLocators: [page.getByTestId("presentation-runtime-ready")],
    },
    {
      path: "/studio/help-demo",
      headingName: "Capture, edit, and rebuild walkthrough media outside the app shell",
      screenshotSlug: "production-demo-studio",
      criticalLocators: [
        page.getByText("Standalone Demo Studio"),
        page.getByRole("link", { name: "Open capture view" }),
      ],
    },
    {
      path: "/studio/help-demo/capture?capture=1&presentation=1",
      headingLocator: page.getByTestId("presentation-runtime-ready"),
      screenshotSlug: "production-demo-capture-runtime",
      criticalLocators: [page.getByText("Master Product Presentation")],
    },
    {
      path: "/studio/video",
      headingName: "Video Studio",
      screenshotSlug: "production-video-studio-route",
      criticalLocators: [page.getByText("This feature is not yet available in the current deployment.")],
    },
    {
      path: "/video-studio/frontend/index.html",
      headingLocator: page.getByText("Standalone Video Studio"),
      screenshotSlug: "production-static-video-studio",
      criticalLocators: [
        page.getByRole("button", { name: "Start screen recording" }),
        page.getByRole("button", { name: "Preview selected cue" }),
      ],
    },
  ];
}

export async function selectFirstNonPlaceholderOption(
  locator: Locator,
  options: { required?: boolean } = {},
): Promise<string | null> {
  const firstValue = await locator.locator("option").evaluateAll((options) => {
    for (const option of options) {
      const element = option as HTMLOptionElement;
      if (!element.disabled && element.value.trim() !== "") {
        return element.value;
      }
    }
    return "";
  });

  if (!firstValue) {
    if (options.required === false) {
      return null;
    }
    throw new Error("Expected at least one selectable non-placeholder option.");
  }

  await locator.selectOption(firstValue);
  return firstValue;
}

export async function expectLocatorsNotToOverlap(
  first: Locator,
  second: Locator,
): Promise<void> {
  const [firstBox, secondBox] = await Promise.all([
    first.boundingBox(),
    second.boundingBox(),
  ]);

  expect(firstBox).not.toBeNull();
  expect(secondBox).not.toBeNull();

  if (!firstBox || !secondBox) {
    return;
  }

  const overlapWidth =
    Math.min(firstBox.x + firstBox.width, secondBox.x + secondBox.width)
    - Math.max(firstBox.x, secondBox.x);
  const overlapHeight =
    Math.min(firstBox.y + firstBox.height, secondBox.y + secondBox.height)
    - Math.max(firstBox.y, secondBox.y);

  expect(overlapWidth <= 0 || overlapHeight <= 0).toBeTruthy();
}

export async function setChoiceField(
  locator: Locator,
  fallbackValue: string,
): Promise<string> {
  const tagName = await locator.evaluate((element) => element.tagName.toLowerCase());

  if (tagName === "select") {
    const selectedValue = await selectFirstNonPlaceholderOption(locator, {
      required: false,
    });
    if (selectedValue) {
      return selectedValue;
    }
  }

  await locator.fill(fallbackValue);
  return fallbackValue;
}
