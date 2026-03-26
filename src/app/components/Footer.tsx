/**
 * Breadcrumbs: src > app > components > Footer
 * Purpose: Render the Footer UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { Link } from "react-router";

import { BrandLockup } from "./BrandLockup";
import { APP_BRAND, BRAND_CSS_VARS } from "../lib/brand";

const FOOTER_LINKS = [
  { label: "Help Center", to: "/help" },
  { label: "Submission Queue", to: "/submission-queue" },
  { label: "Audit Log", to: "/audit-log" },
  { label: "System Configuration", to: "/admin-config" },
] as const;

export function Footer() {
  return (
    <footer
      style={BRAND_CSS_VARS}
      className="border-t border-[color:var(--brand-border)] bg-white/90 px-6 py-4 text-sm backdrop-blur dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]/90"
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <BrandLockup
            compact
            productLabel={APP_BRAND.companyName}
            productName={APP_BRAND.productName}
          />
          <p className="mt-2 text-xs text-gray-500 dark:text-[color:var(--dark-text-muted)]">
            Governed, auditable submission workflows for internal regulatory reporting operations.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-gray-600 dark:text-[color:var(--dark-text-secondary)]">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="transition-colors hover:text-[color:var(--brand-primary)] dark:hover:text-[color:var(--dark-text-muted)]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <p className="text-xs text-gray-400 dark:text-[color:var(--dark-text-muted)]">
            UTC timestamps | Databricks-managed access | (C) {new Date().getFullYear()} {APP_BRAND.companyName}
          </p>
        </div>
      </div>
    </footer>
  );
}
