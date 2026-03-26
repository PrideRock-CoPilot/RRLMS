/**
 * Breadcrumbs: tests > databricks e2e > support > databricks auth
 * Purpose: Centralize the deployed Databricks Playwright runtime settings and auth waits.
 * Public contract: Exports env readers and page-wait helpers for the headed Databricks smoke suite.
 */
import { expect, type Page } from "@playwright/test";

import { waitForSplash } from "../../e2e/support/app";

const DEFAULT_AUTH_TIMEOUT_MS = 10 * 60_000;
const DEFAULT_APP_READY_TIMEOUT_MS = 60_000;
const DEFAULT_POST_RUN_DELAY_MS = 2_000;

const DATABRICKS_LOGIN_URL_PATTERN =
  /accounts\.cloud\.databricks\.com|\.cloud\.databricks\.com\/oidc\/oauth2\/|\/login\.html/i;
const RECOVERABLE_DATABRICKS_AUTH_ERROR_PATTERN =
  /oidc_nonce_missing|select-workspace\?error=/i;

export function getDatabricksBaseUrl(): string {
  const value = process.env.RRLMS_E2E_BASE_URL?.trim();
  if (!value) {
    throw new Error(
      "RRLMS_E2E_BASE_URL is required for the Databricks Playwright suite.",
    );
  }
  return value.replace(/\/+$/, "");
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function isDatabricksLoginUrl(url: string): boolean {
  return DATABRICKS_LOGIN_URL_PATTERN.test(url);
}

export function getDatabricksAuthTimeoutMs(): number {
  return readPositiveIntegerEnv(
    "RRLMS_E2E_AUTH_TIMEOUT_MS",
    DEFAULT_AUTH_TIMEOUT_MS,
  );
}

export function getDatabricksAppReadyTimeoutMs(): number {
  return readPositiveIntegerEnv(
    "RRLMS_E2E_APP_READY_TIMEOUT_MS",
    DEFAULT_APP_READY_TIMEOUT_MS,
  );
}

export async function waitForManualDatabricksLogin(page: Page): Promise<void> {
  const baseUrl = getDatabricksBaseUrl();
  const timeoutMs = getDatabricksAuthTimeoutMs();
  const waitMinutes = Math.round(timeoutMs / 60_000);
  const deadline = Date.now() + timeoutMs;
  let retriedBaseUrl = false;

  console.log(
    `[playwright] Complete the Databricks sign-in in the opened browser window. Waiting up to ${waitMinutes} minute(s) to return to ${baseUrl}.`,
  );

  while (Date.now() < deadline) {
    if (page.url().startsWith(baseUrl)) {
      return;
    }

    if (
      !retriedBaseUrl &&
      RECOVERABLE_DATABRICKS_AUTH_ERROR_PATTERN.test(page.url())
    ) {
      retriedBaseUrl = true;
      console.log(
        "[playwright] Databricks returned a recoverable auth error after sign-in. Reopening the app URL with the current SSO session.",
      );
      await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
      continue;
    }

    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      break;
    }

    await page.waitForURL(
      (url) =>
        url.toString().startsWith(baseUrl) ||
        RECOVERABLE_DATABRICKS_AUTH_ERROR_PATTERN.test(url.toString()),
      { timeout: Math.min(remainingMs, 10_000) },
    ).catch(() => {
      // Keep polling while the user completes the interactive sign-in flow.
    });
  }

  throw new Error(
    `Timed out waiting for Databricks sign-in to return to ${baseUrl}. Final URL: ${page.url()}`,
  );
}

export async function waitForDatabricksAppReady(page: Page): Promise<void> {
  const baseUrl = getDatabricksBaseUrl();
  const timeoutMs = getDatabricksAppReadyTimeoutMs();

  await expect
    .poll(
      () => page.url(),
      {
        timeout: timeoutMs,
        message: "Expected the browser to return to the deployed app URL.",
      },
    )
    .toMatch(new RegExp(`^${escapeRegex(baseUrl)}`));

  await expect
    .poll(
      () => page.url(),
      {
        timeout: timeoutMs,
        message: "Expected the browser to stay out of the Databricks login pages.",
      },
    )
    .not.toMatch(DATABRICKS_LOGIN_URL_PATTERN);

  await expect(page.locator("body")).toBeVisible({ timeout: timeoutMs });
  await waitForSplash(page, 30_000);
  await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {
    // Allow long-lived background requests without blocking the smoke suite.
  });
}

export async function finishDatabricksScenario(page: Page): Promise<void> {
  const keepOpen = readBooleanEnv("RRLMS_E2E_PAUSE_ON_COMPLETE");
  if (keepOpen) {
    console.log(
      "[playwright] Pausing the browser for manual review. Resume or close the browser when you are done.",
    );
    await page.pause();
    return;
  }

  const delayMs = readPositiveIntegerEnv(
    "RRLMS_E2E_POST_RUN_DELAY_MS",
    DEFAULT_POST_RUN_DELAY_MS,
  );
  if (delayMs > 0) {
    await page.waitForTimeout(delayMs);
  }
}

function readBooleanEnv(name: string): boolean {
  const value = process.env[name]?.trim().toLowerCase();
  return value === "1" || value === "true" || value === "yes";
}

function readPositiveIntegerEnv(name: string, defaultValue: number): number {
  const value = process.env[name]?.trim();
  if (!value) {
    return defaultValue;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return defaultValue;
  }
  return parsed;
}
