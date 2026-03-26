/**
 * Breadcrumbs: tests > databricks e2e > smoke > preauth guard
 * Purpose: Verify that the deployed app does not expose protected shell content before Databricks authentication.
 * Public contract: Uses a fresh unauthenticated request context to confirm redirect behavior and absence of app-shell leakage.
 */
import { test, expect } from "@playwright/test";

import {
  getDatabricksBaseUrl,
  isDatabricksLoginUrl,
} from "../support/databricksAuth";

test("redirects unauthenticated traffic without exposing protected shell content", async ({
  request,
}) => {
  const baseUrl = getDatabricksBaseUrl();
  const response = await request.fetch(baseUrl, {
    maxRedirects: 0,
  });

  expect([200, 302, 303, 307, 308]).toContain(response.status());

  const location = response.headers()["location"];
  if (location) {
    expect(isDatabricksLoginUrl(location) || location.startsWith(baseUrl)).toBeTruthy();
  }

  const body = await response.text();
  expect(body).not.toContain("My Pending Approvals");
  expect(body).not.toContain("Report Catalog");
  expect(body).not.toContain("Submission Queue");
});
