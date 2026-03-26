import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene05Submission: DemoSceneManifest = {
  id: "submission-detail",
  title: "Submission Detail Overview",
  subtitle: "Show the submission record as the center of execution for one cycle.",
  preview: "submission-overview",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-submission-detail-overview",
  audienceTags: ["analyst", "operations"],
  routePath: "/submission/SUB-2026-001",
  actorLabel: "Analyst",
  highlights: ["Owner and due date", "Tasks and artifacts", "Shared record of work"],
  narration:
    "Submission Detail is the operating record for one reporting cycle. Teams manage tasks, artifacts, comments, approvals, and filing decisions here instead of spreading work across separate tools.",
  beats: [
    {
      id: "submission-summary",
      title: "Open the operating record",
      body: "Start with the submission header and summary so the audience learns what record they are looking at, who owns it, and what the current deadline is.",
      durationMs: 4200,
      highlights: ["Current owner", "Next deadline"],
      hotspots: [
        {
          id: "submission-summary-card",
          label: "Submission summary",
          detail: "The top of the record explains ownership, state, and urgency at a glance.",
          xPercent: 52,
          yPercent: 24,
        },
      ],
    },
    {
      id: "submission-workload",
      title: "Show tasks and artifacts",
      body: "Move into workload details next. Tasks and artifacts make the record feel operational, not just administrative.",
      durationMs: 8200,
      highlights: ["Tasks", "Artifacts", "Shared context"],
      hotspots: [
        {
          id: "submission-tasks",
          label: "Work in progress",
          detail: "Tasks and uploads show how the team is moving the cycle forward.",
          xPercent: 68,
          yPercent: 52,
          tone: "amber",
        },
      ],
    },
    {
      id: "submission-comments",
      title: "Close on shared visibility",
      body: "End this scene by holding with the tabs visible. The audience should understand that the summary tells everyone what stage the submission is in and where the next action lives.",
      durationMs: 6600,
      highlights: ["Shared record", "Less chasing"],
      hotspots: [
        {
          id: "submission-activity",
          label: "Shared record",
          detail: "Everyone can read the same operating record instead of reconstructing work from separate systems.",
          xPercent: 79,
          yPercent: 72,
          tone: "green",
        },
      ],
    },
  ],
};
