import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene05SubmissionQueue: DemoSceneManifest = {
  id: "submission-queue-bridge",
  title: "Submission Queue Bridge",
  subtitle: "Bridge from governed setup into active reporting execution.",
  preview: "submission-queue",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-submission-queue-bridge",
  audienceTags: ["operations", "execution"],
  routePath: "/submission-queue",
  actorLabel: "Analyst",
  highlights: ["Active work", "Owner and due date", "Current step"],
  narration:
    "Submission Queue is where teams track active reporting work. It narrows the working set to what is live right now, who owns the next step, and where timing risk is building.",
  beats: [
    {
      id: "submission-queue-open",
      title: "Open the active work queue",
      body: "Land on the queue and hold long enough for the full table to read before the pointer moves.",
      durationMs: 4200,
      highlights: ["Active queue", "Operational bridge"],
      hotspots: [
        {
          id: "submission-queue-table",
          label: "Live reporting work",
          detail: "This table bridges cleanly from approved report definitions into active cycles.",
          xPercent: 61,
          yPercent: 46,
        },
      ],
    },
    {
      id: "submission-queue-row",
      title: "Read the showcase row",
      body: "Sweep across the seeded submission row from ID to owner to due date so the audience can see one operating record in motion.",
      durationMs: 6600,
      highlights: ["SUB-2026-001", "Owner", "Due date"],
      hotspots: [
        {
          id: "submission-queue-showcase-row",
          label: "Showcase submission",
          detail: "The seeded record keeps the demo anchored to one controlled story.",
          xPercent: 59,
          yPercent: 39,
          tone: "amber",
        },
      ],
    },
    {
      id: "submission-queue-drill-in",
      title: "Use the record as the handoff",
      body: "End on the showcase row so the next cut into Submission Detail feels like a deliberate drill-in instead of a route jump.",
      durationMs: 6200,
      highlights: ["Drill into record", "Deliberate transition"],
      hotspots: [
        {
          id: "submission-queue-handoff",
          label: "Operating record handoff",
          detail: "The queue is the bridge from broad execution tracking into one submission record.",
          xPercent: 76,
          yPercent: 39,
          tone: "green",
        },
      ],
    },
  ],
};