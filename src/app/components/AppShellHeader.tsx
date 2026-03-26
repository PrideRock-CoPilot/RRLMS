/**
 * Breadcrumbs: src > app > components > AppShellHeader
 * Purpose: Keep the main shell header consistent across authenticated, anonymous, and restricted-access states.
 * Public contract: Exports the shared shell header used by the application layout.
 */
import type { ReactNode } from "react";

import { APP_BRAND, APP_SHELL_BACKGROUND, BRAND_CSS_VARS } from "../lib/brand";
import { BrandLockup } from "./BrandLockup";

type AppShellHeaderProps = {
  rightContent?: ReactNode;
};

export function AppShellHeader({ rightContent }: AppShellHeaderProps) {
  return (
    <header
      style={{ ...BRAND_CSS_VARS, backgroundImage: APP_SHELL_BACKGROUND }}
      className="flex items-center justify-between gap-4 px-6 py-3 text-white"
    >
      <BrandLockup
        context="dark"
        compact
        productLabel="Internal regulatory workspace"
        productName={APP_BRAND.productName}
      />

      {rightContent ? <div className="flex items-center gap-3">{rightContent}</div> : null}
    </header>
  );
}
