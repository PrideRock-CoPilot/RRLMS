/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > pages > ArcadeHubPage
 * Purpose: Render the standalone Arcade cabinet hub without coupling it to enterprise navigation.
 * Public contract: Exports the route-level hub page for the Arcade frontend.
 */
import { Link } from "react-router";

import { CABINETS } from "../features/cabinets/cabinetRegistry";

export function ArcadeHubPage() {
  return (
    <main className="arcade-page">
      <div className="arcade-page__inner">
        <section className="arcade-hero">
          <div className="arcade-hero__copy">
            <p className="arcade-kicker">RRLMS After Hours</p>
            <h1>Arcade Operations Deck</h1>
            <p>
              This workspace is intentionally separate from the regulated product shell.
              It is where future cabinets can evolve without cluttering the enterprise app.
            </p>
          </div>
          <div className="arcade-hero__panel">
            <p className="arcade-hero__label">Build posture</p>
            <ul>
              <li>Standalone Vite frontend</li>
              <li>Optional Python backend services</li>
              <li>Original cabinets only</li>
            </ul>
          </div>
        </section>

        <section className="cabinet-grid" aria-label="Arcade cabinet registry">
          {CABINETS.map((cabinet) => (
            <article key={cabinet.id} className="cabinet-card" data-testid={`cabinet-${cabinet.id}`}>
              <div className="cabinet-card__header">
                <span className={`cabinet-status cabinet-status--${cabinet.status}`}>
                  {cabinet.status === "playable" ? "Playable" : "Coming Soon"}
                </span>
                <span className="cabinet-genre">{cabinet.genre}</span>
              </div>
              <h2>{cabinet.title}</h2>
              <p>{cabinet.description}</p>
              <div className="cabinet-meta">
                <span>{cabinet.controls}</span>
                <span>{cabinet.sessionLength}</span>
              </div>
              {cabinet.status === "playable" ? (
                <Link to={cabinet.path} className="arcade-action">
                  Launch Cabinet
                </Link>
              ) : (
                <span className="arcade-action arcade-action--disabled">Cabinet warming up</span>
              )}
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}