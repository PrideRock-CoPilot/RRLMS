/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > features > deadline dash > gameTypes
 * Purpose: Define the lightweight state contracts for the Deadline Dash cabinet.
 * Public contract: Exports the game snapshot and obstacle types used by the cabinet engine and renderer.
 */
export type GameStatus = "ready" | "running" | "crashed";

export type Obstacle = {
  id: number;
  x: number;
  width: number;
  height: number;
  speed: number;
  color: string;
};

export type GameSnapshot = {
  status: GameStatus;
  score: number;
  bestScore: number;
  elapsedMs: number;
  playerY: number;
  playerVelocity: number;
  nextObstacleId: number;
  nextSpawnInMs: number;
  obstacles: Obstacle[];
};