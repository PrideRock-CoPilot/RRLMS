/**
 * Breadcrumbs: src > app > components > AppThemeProvider
 * Purpose: Render the AppThemeProvider UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { PropsWithChildren } from "react";
import { ThemeProvider } from "next-themes";

export function AppThemeProvider({ children }: PropsWithChildren) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="rrlms.theme"
    >
      {children}
    </ThemeProvider>
  );
}
