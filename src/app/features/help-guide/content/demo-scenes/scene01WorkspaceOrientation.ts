import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene01WorkspaceOrientation: DemoSceneManifest = {
  id: "workspace-orientation",
  title: "Workspace Orientation",
  subtitle: "Establish one governed workspace and the reporting story the demo will follow.",
  preview: "dashboard",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-workspace-orientation",
  audienceTags: ["all-audiences", "intro"],
  routePath: "/",
  actorLabel: "Cross-role presenter",
  highlights: ["Single workspace", "Deterministic dummy data", "Clear route map"],
  narration:
    "Welcome to the Regulatory Reporting Lifecycle Management System. This demo follows one governed reporting story from intake through filing and administration using deterministic dummy data that can be replayed safely.",
  beats: [
    {
      id: "workspace-open",
      title: "Open on the governed shell",
      body: "Start on the dashboard with the left navigation visible. This establishes one stable workspace before the demo drills into specific queues.",
      durationMs: 4200,
      highlights: ["Dashboard shell", "Stable workspace"],
      hotspots: [
        {
          id: "workspace-nav",
          label: "Organized route map",
          detail: "The left navigation makes the operating surfaces readable before any work starts.",
          xPercent: 18,
          yPercent: 44,
        },
      ],
    },
    {
      id: "workspace-storyline",
      title: "Set the reporting storyline",
      body: "Use the route map to frame the story: intake, catalog, execution, approvals, and administration all live in one product instead of separate tools.",
      durationMs: 5200,
      highlights: ["End-to-end flow", "One operating system"],
      hotspots: [
        {
          id: "workspace-storyline-hotspot",
          label: "From intake to filing",
          detail: "The demo follows one reporting thread across the main operational surfaces.",
          xPercent: 57,
          yPercent: 26,
          tone: "green",
        },
      ],
    },
    {
      id: "workspace-close",
      title: "Close on safe reuse",
      body: "End the intro by reinforcing that the showcase uses deterministic data, so the same presentation can be reused for training and leadership without exposing live records.",
      durationMs: 5200,
      highlights: ["Reusable presentation", "Dummy data only"],
      hotspots: [
        {
          id: "workspace-safe-demo",
          label: "Safe showcase data",
          detail: "Deterministic records make the walkthrough stable enough for onboarding and executive demos.",
          xPercent: 72,
          yPercent: 58,
          tone: "amber",
        },
      ],
    },
  ],
};
