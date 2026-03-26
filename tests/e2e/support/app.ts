/**
 * Breadcrumbs: tests > e2e > support > app
 * Purpose: Implement the app module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { expect, type Page } from "@playwright/test";

export function uniqueValue(prefix: string): string {
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 1_000)}`;
  return `${prefix}-${suffix}`;
}

export async function installBrowserInteractionRecorders(
  page: Page,
): Promise<void> {
  await page.addInitScript(() => {
    const openedUrls: string[] = [];
    const alertMessages: string[] = [];
    const nativeOpen = window.open.bind(window);

    Object.defineProperty(window, "__rrlmsOpenedUrls", {
      configurable: true,
      writable: false,
      value: openedUrls,
    });

    window.open = (...args) => {
      const [nextUrl] = args;
      if (typeof nextUrl === "string") {
        openedUrls.push(nextUrl);
      }
      return null;
    };

    Object.defineProperty(window, "__rrlmsAlertMessages", {
      configurable: true,
      writable: false,
      value: alertMessages,
    });

    window.alert = (message?: string) => {
      alertMessages.push(String(message ?? ""));
    };

    Object.defineProperty(window, "__rrlmsNativeOpen", {
      configurable: true,
      writable: false,
      value: nativeOpen,
    });
  });
}

export async function readOpenedUrls(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const value = (window as Window & { __rrlmsOpenedUrls?: string[] }).__rrlmsOpenedUrls;
    return Array.isArray(value) ? [...value] : [];
  });
}

export async function readAlertMessages(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const value = (window as Window & { __rrlmsAlertMessages?: string[] })
      .__rrlmsAlertMessages;
    return Array.isArray(value) ? [...value] : [];
  });
}

export async function gotoRoute(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator("body")).toBeVisible();
  await waitForSplash(page);
  await acceptPendingAgreementIfPresent(page);
}

export async function acceptPendingAgreementIfPresent(page: Page): Promise<void> {
  const agreeButton = page.getByRole("button", { name: "I Agree", exact: true }).first();
  const isVisible = await agreeButton.isVisible().catch(() => false);

  if (!isVisible) {
    return;
  }

  await agreeButton.click();
  await expect(agreeButton).toBeHidden();
}

export async function waitForSplash(
  page: Page,
  timeoutMs = 5_000,
): Promise<void> {
  const splash = page.locator("div.fixed.inset-0.z-\\[9999\\]").first();
  try {
    await splash.waitFor({ state: "hidden", timeout: timeoutMs });
  } catch {
    // Continue when the splash is already gone or was never rendered.
  }
}
