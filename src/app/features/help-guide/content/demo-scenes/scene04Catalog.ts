import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene04Catalog: DemoSceneManifest = {
  id: "catalog-governance",
  title: "Report Catalog",
  subtitle: "Show the approved reporting definitions that govern how a cycle starts.",
  preview: "catalog",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-catalog-governance",
  audienceTags: ["operations", "governance"],
  routePath: "/report-catalog",
  actorLabel: "Analyst",
  highlights: ["Approved definitions", "Controlled start point", "Stable report metadata"],
  narration:
    "Report Catalog is the controlled library of reporting definitions. Teams start from approved scope, workflow, and ownership instead of rebuilding a process from memory.",
  beats: [
    {
      id: "catalog-library",
      title: "Present the controlled library",
      body: "Use the grid to show that reporting work starts from governed definitions, not from a blank page or a side spreadsheet.",
      durationMs: 4200,
      highlights: ["Governed catalog", "Stable metadata"],
      hotspots: [
        {
          id: "catalog-table",
          label: "Report library",
          detail: "The catalog gives the demo a clear source of truth before work starts.",
          xPercent: 62,
          yPercent: 48,
        },
      ],
    },
    {
      id: "catalog-start",
      title: "Start a new cycle",
      body: "Then show the start-submission action so the audience can see how one approved report becomes one governed reporting cycle.",
      durationMs: 7000,
      highlights: ["Start submission", "Controlled handoff"],
      hotspots: [
        {
          id: "catalog-start-button",
          label: "Start submission",
          detail: "This is the clean handoff from catalog governance into active work.",
          xPercent: 78,
          yPercent: 40,
          tone: "green",
        },
      ],
    },
    {
      id: "catalog-ownership",
      title: "Explain why this matters",
      body: "Close by explaining that catalog governance keeps ownership and approval expectations aligned before any operational pressure hits the team.",
      durationMs: 6800,
      highlights: ["Aligned setup", "Lower rework"],
      hotspots: [
        {
          id: "catalog-metadata",
          label: "Governed metadata",
          detail: "The audience should understand that ownership and timing are configured before the cycle begins.",
          xPercent: 52,
          yPercent: 28,
          tone: "amber",
        },
      ],
    },
  ],
};
