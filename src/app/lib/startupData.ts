/**
 * Breadcrumbs: src > app > lib > startup data
 * Purpose: Provide React context for data prefetched during the splash startup sequence.
 * Public contract: Exports a provider set by App.tsx and a consumer hook used by Layout and Dashboard
 *   so components render immediately with prefetched data instead of showing loading screens.
 */
import { createContext, useContext } from "react";

import type { CurrentAccessData } from "./rrlmsModels";
import type { DashboardData } from "./rrlmsModels";

export type StartupData = {
  access: CurrentAccessData | null;
  dashboard: DashboardData | null;
};

const EMPTY: StartupData = { access: null, dashboard: null };

const StartupDataContext = createContext<StartupData>(EMPTY);

export const StartupDataProvider = StartupDataContext.Provider;

export function useStartupData(): StartupData {
  return useContext(StartupDataContext);
}
