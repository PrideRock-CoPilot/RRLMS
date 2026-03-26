import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene07Filing: DemoSceneManifest = {
  id: "filing-governance",
  title: "Filing Governance",
  subtitle: "Show structured regulator-facing events, evidence, and corrective actions.",
  preview: "filing-governance",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-filing-governance",
  audienceTags: ["compliance", "governance"],
  routePath: "/submission/SUB-2026-001?tab=filing",
  actorLabel: "Compliance",
  highlights: ["External events", "Evidence links", "Corrective actions"],
  narration:
    "The filing tab goes beyond a simple status label. It captures attestations, evidence links, regulator-facing events, and corrective actions as structured records.",
  beats: [
    {
      id: "filing-events",
      title: "Show structured filing events",
      body: "Start with the full filing tab and let the audience orient before the pointer moves.",
      durationMs: 4200,
      highlights: ["External events", "Structured milestones"],
      hotspots: [
        {
          id: "filing-events-grid",
          label: "External events",
          detail: "These records turn filing activity into a governable timeline.",
          xPercent: 58,
          yPercent: 30,
        },
      ],
    },
    {
      id: "filing-evidence",
      title: "Move to evidence and attestations",
      body: "Then move across attestations, evidence links, and regulator-facing events. The audience should see that proof and accountability are built into the record, not bolted on afterward.",
      durationMs: 7800,
      highlights: ["Evidence", "Attestations"],
      hotspots: [
        {
          id: "filing-evidence",
          label: "Evidence links",
          detail: "Evidence stays linked to approved storage instead of being copied into free text.",
          xPercent: 74,
          yPercent: 54,
          tone: "green",
        },
      ],
    },
    {
      id: "filing-corrective",
      title: "Close on follow-through",
      body: "End by landing on corrective actions so the audience understands that filing governance includes follow-through when something needs to be fixed.",
      durationMs: 6000,
      highlights: ["Corrective actions", "Follow-through"],
      hotspots: [
        {
          id: "filing-corrective",
          label: "Corrective action",
          detail: "Governance is stronger when issues are tracked to completion on the same record.",
          xPercent: 55,
          yPercent: 74,
          tone: "amber",
        },
      ],
    },
  ],
};
