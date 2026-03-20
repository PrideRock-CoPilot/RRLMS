/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > features > deadline dash > DeadlineDashCanvas
 * Purpose: Render the Deadline Dash cabinet surface from the current game snapshot.
 * Public contract: Exports the canvas renderer used by the Deadline Dash route page.
 */
import { useEffect, useRef } from "react";

import {
  GAME_HEIGHT,
  GAME_WIDTH,
  GROUND_LINE_Y,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  PLAYER_X,
} from "./gameConstants";
import type { GameSnapshot } from "./gameTypes";

type DeadlineDashCanvasProps = {
  snapshot: GameSnapshot;
};

export function DeadlineDashCanvas({ snapshot }: DeadlineDashCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const background = context.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    background.addColorStop(0, "#07111d");
    background.addColorStop(1, "#13071f");
    context.fillStyle = background;
    context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    context.fillStyle = "rgba(130, 255, 224, 0.08)";
    for (let x = 0; x < GAME_WIDTH; x += 32) {
      context.fillRect(x, 0, 1, GAME_HEIGHT);
    }

    context.strokeStyle = "#76f5c8";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, GROUND_LINE_Y + 2);
    context.lineTo(GAME_WIDTH, GROUND_LINE_Y + 2);
    context.stroke();

    context.fillStyle = "#34d399";
    context.fillRect(PLAYER_X, snapshot.playerY, PLAYER_WIDTH, PLAYER_HEIGHT);
    context.fillStyle = "#08111a";
    context.fillRect(PLAYER_X + 24, snapshot.playerY + 10, 5, 5);

    snapshot.obstacles.forEach((obstacle) => {
      context.fillStyle = obstacle.color;
      context.fillRect(obstacle.x, GROUND_LINE_Y - obstacle.height, obstacle.width, obstacle.height);
    });

    if (snapshot.status !== "running") {
      context.fillStyle = "rgba(7, 17, 29, 0.72)";
      context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      context.fillStyle = "#f8ffcc";
      context.font = '28px "Courier New", monospace';
      context.textAlign = "center";
      context.fillText(
        snapshot.status === "crashed" ? "Run down. Press Enter to restart." : "Press Enter to start.",
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
      );
    }
  }, [snapshot]);

  return (
    <canvas
      ref={canvasRef}
      width={GAME_WIDTH}
      height={GAME_HEIGHT}
      className="deadline-dash-canvas"
      role="img"
      aria-label="Deadline Dash game surface"
    />
  );
}