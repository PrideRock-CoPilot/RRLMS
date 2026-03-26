import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene08Reports: DemoSceneManifest = {
  id: "reports-and-analytics",
  title: "Reports And Analytics",
  subtitle: "Show quick management reporting first, then deeper analytic patterns.",
  preview: "reports-analytics",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-reports-and-analytics",
  audienceTags: ["leadership", "analytics"],
  routePath: "/reports",
  actorLabel: "Manager",
  highlights: ["Operational trends", "Exportable insight", "Workload visibility"],
  narration:
    "Reports gives leadership a fast summary of operational status, and analytics goes deeper into patterns, bottlenecks, and risk signals without opening every record one by one.",
  beats: [
    {
      id: "reports-trends",
      title: "Start with reports summary",
      body: "Open on the summary view so the audience sees the quick management layer before the deeper analytics layer.",
      durationMs: 6200,
      highlights: ["Reports summary", "Leadership view"],
      hotspots: [
        {
          id: "reports-topline",
          label: "Reports summary",
          detail: "This is the quick management view of progress, pressure, and overall performance.",
          xPercent: 56,
          yPercent: 24,
        },
      ],
    },
    {
      id: "reports-breakdown",
      title: "Hold on the summary layer",
      body: "Keep the shot steady on the summary panels long enough for the audience to read them as leadership-facing output, not just another queue.",
      durationMs: 6200,
      highlights: ["Management summary", "Readability"],
      hotspots: [
        {
          id: "reports-breakdown",
          label: "Operational snapshot",
          detail: "This view is meant to answer the fast management question before deeper analysis begins.",
          xPercent: 72,
          yPercent: 48,
          tone: "amber",
        },
      ],
    },
    {
      id: "reports-export",
      title: "Move into analytics depth",
      body: "Use the lower analytics breakdown to show how the product scales from status reporting into deeper bottlenecks and risk patterns.",
      durationMs: 7600,
      highlights: ["Analytics depth", "Risk signals"],
      hotspots: [
        {
          id: "reports-export",
          label: "Analytics breakdown",
          detail: "Analytics turns submission data into patterns without opening every record one by one.",
          xPercent: 77,
          yPercent: 64,
          tone: "green",
        },
      ],
    },
  ],
};
