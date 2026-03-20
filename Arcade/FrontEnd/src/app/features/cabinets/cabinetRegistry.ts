/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > features > cabinets > cabinetRegistry
 * Purpose: Centralize cabinet metadata so the hub and future services share a single cabinet registry shape.
 * Public contract: Exports the cabinet registry used by Arcade navigation and presentation.
 */
export type CabinetStatus = "playable" | "coming-soon";

export type CabinetRecord = {
  id: string;
  title: string;
  description: string;
  genre: string;
  controls: string;
  sessionLength: string;
  path: string;
  status: CabinetStatus;
};

export const CABINETS: CabinetRecord[] = [
  {
    id: "deadline-dash",
    title: "Deadline Dash",
    description: "A side-scrolling sprint through blockers, gaps, and late-cycle chaos.",
    genre: "Platform Runner",
    controls: "Space / W / Arrow Up",
    sessionLength: "60-90 second runs",
    path: "/cabinets/deadline-dash",
    status: "playable",
  },
  {
    id: "route-rush",
    title: "Route Rush",
    description: "Paper route energy with traffic, timing, and hostile curbside geometry.",
    genre: "Delivery Dodger",
    controls: "Arrow keys",
    sessionLength: "90 second shift",
    path: "/cabinets/route-rush",
    status: "coming-soon",
  },
  {
    id: "maze-watch",
    title: "Maze Watch",
    description: "A pressure maze where every wrong turn feeds the audit trail.",
    genre: "Maze Chase",
    controls: "Arrow keys",
    sessionLength: "Endless pursuit",
    path: "/cabinets/maze-watch",
    status: "coming-soon",
  },
  {
    id: "blitz-committee",
    title: "Blitz Committee",
    description: "A future cabinet for high-chaos, top-down field combat without franchise baggage.",
    genre: "Arcade Sports",
    controls: "Gamepad or keyboard",
    sessionLength: "Quick match",
    path: "/cabinets/blitz-committee",
    status: "coming-soon",
  },
];