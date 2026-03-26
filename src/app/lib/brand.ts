/**
 * Breadcrumbs: src > app > lib > brand
 * Purpose: Keep internal AmeriHealth Caritas branding in one place for shell chrome, support views, and email defaults.
 * Public contract: Exports app branding constants, shared CSS variables, and copy used across the frontend.
 */
import type { CSSProperties } from "react";

export const APP_BRAND = {
  companyName: "AmeriHealth Caritas",
  productShortName: "RRLMS",
  productName: "Regulatory Reporting Lifecycle Management System",
  workspaceName: "RRLMS Workspace",
  internalLabel: "Internal workspace",
  logoAlt: "AmeriHealth Caritas logo",
  emailFooterText:
    "This is an automated AmeriHealth Caritas message from the Regulatory Reporting Lifecycle Management System.",
  colors: {
    primary: "#003DA5",
    primaryDark: "#0A2458",
    headerStart: "#0A2458",
    headerEnd: "#003DA5",
    ink: "#1D2B39",
    muted: "#60708D",
    border: "#C6CFE4",
    surface: "#EEF3FB",
    page: "#EAF0F8",
    pageAlt: "#F2F4F8",
    accent: "#D22730",
    accentSoft: "#FCE8EB",
  },
} as const;

export const VIDEO_DEMO_BRAND_STORAGE_KEY = "rrlms.video-demo-brand-mode";
export const VIDEO_DEMO_BRAND_STORAGE_VALUE = "generic";

export function isVideoDemoBrandEnabled() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(VIDEO_DEMO_BRAND_STORAGE_KEY) === VIDEO_DEMO_BRAND_STORAGE_VALUE;
  } catch {
    return false;
  }
}

export const DEFAULT_EMAIL_BRAND_COLOR = APP_BRAND.colors.primary;

export const BRAND_CSS_VARS = {
  "--brand-primary": APP_BRAND.colors.primary,
  "--brand-primary-dark": APP_BRAND.colors.primaryDark,
  "--brand-header-start": APP_BRAND.colors.headerStart,
  "--brand-header-end": APP_BRAND.colors.headerEnd,
  "--brand-ink": APP_BRAND.colors.ink,
  "--brand-muted": APP_BRAND.colors.muted,
  "--brand-border": APP_BRAND.colors.border,
  "--brand-surface": APP_BRAND.colors.surface,
  "--brand-page": APP_BRAND.colors.page,
  "--brand-page-alt": APP_BRAND.colors.pageAlt,
  "--brand-accent": APP_BRAND.colors.accent,
  "--brand-accent-soft": APP_BRAND.colors.accentSoft,
} as CSSProperties;

export const APP_SHELL_BACKGROUND = `linear-gradient(90deg, ${APP_BRAND.colors.headerStart} 0%, ${APP_BRAND.colors.headerEnd} 100%)`;
export const SUPPORT_SURFACE_BACKGROUND = `radial-gradient(circle at top, ${APP_BRAND.colors.pageAlt} 0%, ${APP_BRAND.colors.page} 48%, #E0E5EF 100%)`;
