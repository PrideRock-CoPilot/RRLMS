/**
 * Breadcrumbs: src > app > components > ui > chart > types
 * Purpose: Define the shared chart config types and theme selectors used by the chart helpers.
 * Public contract: Exports chart config types and theme metadata consumed by chart UI modules.
 */

import * as React from "react";

export const THEMES = { light: "", dark: ".dark" } as const;

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  );
};

export type ChartContextProps = {
  config: ChartConfig;
};
