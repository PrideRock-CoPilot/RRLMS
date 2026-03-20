/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > features > deadline dash > gameEngine
 * Purpose: Own the pure Deadline Dash game rules so rendering and React state stay separate.
 * Public contract: Exports deterministic snapshot helpers used by the Deadline Dash cabinet hook.
 */
import {
  GAME_WIDTH,
  GRAVITY,
  GROUND_LINE_Y,
  JUMP_VELOCITY,
  OBSTACLE_MAX_HEIGHT,
  OBSTACLE_MAX_WIDTH,
  OBSTACLE_MIN_HEIGHT,
  OBSTACLE_MIN_WIDTH,
  PLAYER_GROUND_Y,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  PLAYER_X,
  SCORE_RATE,
  SPAWN_MAX_MS,
  SPAWN_MIN_MS,
} from "./gameConstants";
import type { GameSnapshot, Obstacle } from "./gameTypes";

const OBSTACLE_COLORS = ["#ff7a59", "#ffd166", "#6ee7b7", "#60a5fa"];

export function createInitialGame(bestScore: number): GameSnapshot {
  return {
    status: "ready",
    score: 0,
    bestScore,
    elapsedMs: 0,
    playerY: PLAYER_GROUND_Y,
    playerVelocity: 0,
    nextObstacleId: 1,
    nextSpawnInMs: 1200,
    obstacles: [],
  };
}

export function startGame(snapshot: GameSnapshot): GameSnapshot {
  return snapshot.status === "running" ? snapshot : { ...snapshot, status: "running" };
}

export function jumpGame(snapshot: GameSnapshot): GameSnapshot {
  if (snapshot.status !== "running") {
    return snapshot;
  }

  const onGround = snapshot.playerY >= PLAYER_GROUND_Y - 0.5;
  return onGround ? { ...snapshot, playerVelocity: JUMP_VELOCITY } : snapshot;
}

export function stepGame(snapshot: GameSnapshot, deltaMs: number): GameSnapshot {
  if (snapshot.status !== "running") {
    return snapshot;
  }

  const deltaSeconds = deltaMs / 1000;
  const velocity = snapshot.playerVelocity + GRAVITY * deltaSeconds;
  const playerY = Math.min(PLAYER_GROUND_Y, snapshot.playerY + velocity * deltaSeconds);
  const playerVelocity = playerY >= PLAYER_GROUND_Y ? 0 : velocity;
  const nextSpawnInMs = snapshot.nextSpawnInMs - deltaMs;

  let nextSnapshot: GameSnapshot = {
    ...snapshot,
    score: snapshot.score + deltaMs * SCORE_RATE,
    elapsedMs: snapshot.elapsedMs + deltaMs,
    playerY,
    playerVelocity,
    nextSpawnInMs,
    obstacles: snapshot.obstacles
      .map((obstacle) => ({ ...obstacle, x: obstacle.x - obstacle.speed * deltaSeconds }))
      .filter((obstacle) => obstacle.x + obstacle.width > -40),
  };

  if (nextSpawnInMs <= 0) {
    nextSnapshot = spawnObstacle(nextSnapshot);
  }

  if (hasCollision(nextSnapshot)) {
    const bestScore = Math.max(nextSnapshot.bestScore, Math.floor(nextSnapshot.score));
    return { ...nextSnapshot, status: "crashed", bestScore };
  }

  return nextSnapshot;
}

function spawnObstacle(snapshot: GameSnapshot): GameSnapshot {
  const obstacle: Obstacle = {
    id: snapshot.nextObstacleId,
    x: GAME_WIDTH + 40,
    width: randomBetween(OBSTACLE_MIN_WIDTH, OBSTACLE_MAX_WIDTH),
    height: randomBetween(OBSTACLE_MIN_HEIGHT, OBSTACLE_MAX_HEIGHT),
    speed: randomBetween(300, 430),
    color: OBSTACLE_COLORS[snapshot.nextObstacleId % OBSTACLE_COLORS.length],
  };

  return {
    ...snapshot,
    nextObstacleId: snapshot.nextObstacleId + 1,
    nextSpawnInMs: randomBetween(SPAWN_MIN_MS, SPAWN_MAX_MS),
    obstacles: [...snapshot.obstacles, obstacle],
  };
}

function hasCollision(snapshot: GameSnapshot): boolean {
  const playerBottom = snapshot.playerY + PLAYER_HEIGHT;
  const playerRight = PLAYER_X + PLAYER_WIDTH;

  return snapshot.obstacles.some((obstacle) => {
    const obstacleTop = GROUND_LINE_Y - obstacle.height;
    const obstacleRight = obstacle.x + obstacle.width;
    const horizontallyOverlapping = playerRight > obstacle.x && PLAYER_X < obstacleRight;
    const verticallyOverlapping = playerBottom > obstacleTop;
    return horizontallyOverlapping && verticallyOverlapping;
  });
}

function randomBetween(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min));
}