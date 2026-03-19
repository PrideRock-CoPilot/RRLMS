import {
  expect,
  test as base,
  type BrowserContext,
  type Page,
} from "@playwright/test";

import { installBrowserInteractionRecorders } from "../support/app";
import { getActorHeaders, type ActorName } from "../support/actors";

const baseURL = process.env.RRLMS_E2E_BASE_URL ?? "http://127.0.0.1:3101";

type ActorFixtures = {
  createActorContext: (actor: ActorName) => Promise<BrowserContext>;
  createActorPage: (actor: ActorName) => Promise<Page>;
};

export const test = base.extend<ActorFixtures>({
  createActorContext: async ({ browser }, use) => {
    const contexts: BrowserContext[] = [];

    await use(async (actor) => {
      const context = await browser.newContext({
        baseURL,
        extraHTTPHeaders: getActorHeaders(actor),
      });
      contexts.push(context);
      return context;
    });

    await Promise.all(contexts.map(async (context) => context.close()));
  },
  createActorPage: async ({ createActorContext }, use) => {
    await use(async (actor) => {
      const context = await createActorContext(actor);
      const page = await context.newPage();
      await installBrowserInteractionRecorders(page);
      return page;
    });
  },
});

export { expect };
