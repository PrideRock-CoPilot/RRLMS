import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene06Workflow: DemoSceneManifest = {
  id: "workflow-runtime",
  title: "Workflow Runtime",
  subtitle: "Show assignment ownership, reminders, escalations, and decision controls.",
  preview: "submission-workflow",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-workflow-runtime",
  audienceTags: ["reviewers", "compliance"],
  routePath: "/submission/SUB-2026-001?tab=workflow",
  actorLabel: "Manager",
  highlights: ["Assignment state", "Decision controls", "Audit-safe overrides"],
  narration:
    "The workflow view exposes live approval runtime state. Reviewers can see who is assigned, when the decision is due, how reminders or escalations are tracking, and which controls are available to them.",
  beats: [
    {
      id: "workflow-ownership",
      title: "Show who owns the next decision",
      body: "Open with current assignments and ownership. The goal is to make it obvious who needs to act next and why.",
      durationMs: 4200,
      highlights: ["Assignment owner", "Due date"],
      hotspots: [
        {
          id: "workflow-assignment",
          label: "Active assignment",
          detail: "This is where the next reviewer learns that the work is truly assigned to them.",
          xPercent: 56,
          yPercent: 26,
        },
      ],
    },
    {
      id: "workflow-decision",
      title: "Demonstrate decision controls",
      body: "Then show assignment, due-date, and reminder state together. The point is to show live runtime visibility rather than just a static status label.",
      durationMs: 7800,
      highlights: ["Approve", "Clarify", "Escalate"],
      hotspots: [
        {
          id: "workflow-actions",
          label: "Decision actions",
          detail: "This area turns workflow from static status into governed action.",
          xPercent: 74,
          yPercent: 48,
          tone: "amber",
        },
      ],
    },
    {
      id: "workflow-audit",
      title: "Close on audit-safe control",
      body: "Close by hovering the action and override areas without submitting anything. If an exception path is used, the system still requires an explicit reason so the decision remains auditable.",
      durationMs: 9000,
      highlights: ["Override reason", "Reminder history"],
      hotspots: [
        {
          id: "workflow-history",
          label: "Runtime history",
          detail: "Audit-safe workflow means the why is visible, not just the final result.",
          xPercent: 52,
          yPercent: 72,
          tone: "green",
        },
      ],
    },
  ],
};
