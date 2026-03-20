/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > pages > DeadlineDashPage
 * Purpose: Orchestrate the first playable cabinet while delegating game logic and rendering to focused modules.
 * Public contract: Exports the route-level page component for the Deadline Dash cabinet.
 */
import { Link } from "react-router";

import { DeadlineDashCanvas } from "../features/deadline-dash/DeadlineDashCanvas";
import { useDeadlineDashGame } from "../features/deadline-dash/useDeadlineDashGame";

export function DeadlineDashPage() {
  const game = useDeadlineDashGame();

  return (
    <main className="arcade-page arcade-page--game">
      <div className="arcade-page__inner">
        <header className="cabinet-header">
          <div>
            <p className="arcade-kicker">Cabinet 01</p>
            <h1>Deadline Dash</h1>
            <p>
              Sprint through the reporting lane, clear blockers, and keep the submission
              alive as long as possible.
            </p>
          </div>
          <Link to="/" className="arcade-action arcade-action--ghost">
            Back to hub
          </Link>
        </header>

        <div className="deadline-dash-layout">
          <section className="deadline-dash-stage">
            <div className="deadline-dash-hud">
              <div>
                <span className="deadline-dash-hud__label">Status</span>
                <strong>{game.statusLabel}</strong>
              </div>
              <div>
                <span className="deadline-dash-hud__label">Score</span>
                <strong data-testid="deadline-dash-score">{game.displayScore}</strong>
              </div>
              <div>
                <span className="deadline-dash-hud__label">Best</span>
                <strong>{game.bestScore}</strong>
              </div>
            </div>

            <DeadlineDashCanvas snapshot={game.snapshot} />

            <div className="deadline-dash-actions">
              <button type="button" className="arcade-action" onClick={game.handleStartOrRestart}>
                {game.snapshot.status === "crashed" ? "Restart Run" : "Start Run"}
              </button>
              <button type="button" className="arcade-action arcade-action--ghost" onClick={game.handleJump}>
                Jump
              </button>
            </div>
          </section>

          <aside className="cabinet-panel">
            <h2>Cabinet Notes</h2>
            <ul>
              <li>Press `Space`, `W`, or `Arrow Up` to jump.</li>
              <li>Press `Enter` to start a new run.</li>
              <li>Best score is stored locally in the browser.</li>
            </ul>

            <div className="cabinet-panel__callout">
              <strong>Implementation seam</strong>
              <p>
                This first cabinet proves the workspace split. Future cabinets can share the
                same engine modules without touching the enterprise app.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}