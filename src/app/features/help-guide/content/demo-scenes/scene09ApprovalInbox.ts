import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene09ApprovalInbox: DemoSceneManifest = {
  id: "approval-inbox",
  title: "Approval Inbox",
  subtitle: "Show the reviewer point of view as a distinct work surface.",
  preview: "approval-inbox",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-approval-inbox",
  audienceTags: ["reviewers", "approvals"],
  routePath: "/approval-inbox",
  actorLabel: "Manager",
  highlights: ["Assigned decisions", "Role-specific queue", "Focused review"],
  narration:
    "Approval Inbox gives reviewers a role-specific workspace. Instead of scanning the whole operational backlog, they can focus only on the decisions assigned to them.",
  beats: [
    {
      id: "approval-inbox-open",
      title: "Open the reviewer workspace",
      body: "Land on the inbox and leave a short pause so the reviewer-specific queue reads clearly.",
      durationMs: 4200,
      highlights: ["Reviewer queue", "Assigned work"],
      hotspots: [
        {
          id: "approval-inbox-table",
          label: "Assigned decisions",
          detail: "This surface narrows the reviewer view to work that needs their decision now.",
          xPercent: 59,
          yPercent: 43,
        },
      ],
    },
    {
      id: "approval-inbox-focus",
      title: "Show role-specific focus",
      body: "Hover the search or filter area and then the assigned item so the audience sees that reviewers do not need to scan the whole queue.",
      durationMs: 6400,
      highlights: ["Focused review", "Less queue scanning"],
      hotspots: [
        {
          id: "approval-inbox-filter",
          label: "Search and filter",
          detail: "Filtering keeps approval work fast without hiding its broader context.",
          xPercent: 72,
          yPercent: 25,
          tone: "amber",
        },
      ],
    },
    {
      id: "approval-inbox-close",
      title: "Close on separation of concerns",
      body: "End on the assigned row itself. That makes the distinction between queue management and reviewer action feel intentional.",
      durationMs: 5400,
      highlights: ["Role separation", "Fast decisions"],
      hotspots: [
        {
          id: "approval-inbox-row",
          label: "Assigned item",
          detail: "Reviewer work stays focused without losing the larger process context.",
          xPercent: 54,
          yPercent: 42,
          tone: "green",
        },
      ],
    },
  ],
};