/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > App
 * Purpose: Render the standalone Arcade shell and host route outlets for the arcade workspace.
 * Public contract: Exports the root app component used by the Arcade router.
 */
import { Outlet } from "react-router";

export function App() {
  return (
    <div className="arcade-shell">
      <Outlet />
    </div>
  );
}