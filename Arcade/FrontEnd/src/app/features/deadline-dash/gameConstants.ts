/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > features > deadline dash > gameConstants
 * Purpose: Hold the rendering and physics constants for the Deadline Dash cabinet.
 * Public contract: Exports immutable constants used by the cabinet engine and canvas.
 */
export const GAME_WIDTH = 880;
export const GAME_HEIGHT = 360;
export const PLAYER_X = 120;
export const PLAYER_WIDTH = 40;
export const PLAYER_HEIGHT = 40;
export const GROUND_LINE_Y = 300;
export const PLAYER_GROUND_Y = GROUND_LINE_Y - PLAYER_HEIGHT;
export const GRAVITY = 1950;
export const JUMP_VELOCITY = -700;
export const SCORE_RATE = 0.018;
export const OBSTACLE_MIN_HEIGHT = 34;
export const OBSTACLE_MAX_HEIGHT = 78;
export const OBSTACLE_MIN_WIDTH = 24;
export const OBSTACLE_MAX_WIDTH = 58;
export const SPAWN_MIN_MS = 850;
export const SPAWN_MAX_MS = 1650;
export const MAX_FRAME_DELTA_MS = 34;