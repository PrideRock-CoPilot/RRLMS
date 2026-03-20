/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > pages > NotFoundPage
 * Purpose: Render a clean fallback for unknown Arcade routes.
 * Public contract: Exports the route-level not-found page for the Arcade frontend.
 */
import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <main className="arcade-page arcade-page--centered">
      <div className="arcade-page__inner arcade-page__inner--narrow">
        <p className="arcade-kicker">Cabinet signal lost</p>
        <h1>Route not found</h1>
        <p>The requested cabinet does not exist in this workspace yet.</p>
        <Link to="/" className="arcade-action">
          Return to arcade hub
        </Link>
      </div>
    </main>
  );
}