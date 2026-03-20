/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > features > deadline dash > useDeadlineDashGame
 * Purpose: Manage the Deadline Dash game session state, input handling, and frame loop.
 * Public contract: Exports the hook consumed by the Deadline Dash route page.
 */
import { useEffect, useRef, useState } from "react";

import { MAX_FRAME_DELTA_MS } from "./gameConstants";
import { createInitialGame, jumpGame, startGame, stepGame } from "./gameEngine";
import type { GameSnapshot } from "./gameTypes";

const BEST_SCORE_STORAGE_KEY = "rrlms.arcade.deadline-dash.best-score";

export function useDeadlineDashGame() {
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => createInitialGame(readStoredBestScore()));
  const frameHandleRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (snapshot.status !== "running") {
      lastFrameRef.current = null;
      return undefined;
    }

    function advanceFrame(frameTime: number) {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = frameTime;
      }

      const deltaMs = Math.min(frameTime - lastFrameRef.current, MAX_FRAME_DELTA_MS);
      lastFrameRef.current = frameTime;
      setSnapshot((current) => stepGame(current, deltaMs));
      frameHandleRef.current = window.requestAnimationFrame(advanceFrame);
    }

    frameHandleRef.current = window.requestAnimationFrame(advanceFrame);

    return () => {
      if (frameHandleRef.current !== null) {
        window.cancelAnimationFrame(frameHandleRef.current);
      }
      frameHandleRef.current = null;
      lastFrameRef.current = null;
    };
  }, [snapshot.status]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(snapshot.bestScore));
    } catch {
      // Ignore storage failures and keep the session playable.
    }
  }, [snapshot.bestScore]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat) {
        return;
      }

      if (event.code === "Enter") {
        event.preventDefault();
        setSnapshot((current) => prepareRun(current, false));
        return;
      }

      if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
        event.preventDefault();
        setSnapshot((current) => jumpGame(prepareRun(current, true)));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return {
    snapshot,
    bestScore: snapshot.bestScore,
    displayScore: Math.floor(snapshot.score),
    statusLabel: describeStatus(snapshot.status),
    handleJump: () => setSnapshot((current) => jumpGame(prepareRun(current, true))),
    handleStartOrRestart: () => setSnapshot((current) => prepareRun(current, false)),
  };
}

function prepareRun(snapshot: GameSnapshot, allowJumpStart: boolean): GameSnapshot {
  if (snapshot.status === "running") {
    return snapshot;
  }

  const baseSnapshot = snapshot.status === "crashed" ? createInitialGame(snapshot.bestScore) : snapshot;
  const runningSnapshot = startGame(baseSnapshot);

  return allowJumpStart ? runningSnapshot : runningSnapshot;
}

function describeStatus(status: GameSnapshot["status"]): string {
  switch (status) {
    case "running":
      return "Live run";
    case "crashed":
      return "Run failed";
    default:
      return "Ready";
  }
}

function readStoredBestScore(): number {
  if (typeof window === "undefined") {
    return 0;
  }

  try {
    const value = Number(window.localStorage.getItem(BEST_SCORE_STORAGE_KEY));
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}