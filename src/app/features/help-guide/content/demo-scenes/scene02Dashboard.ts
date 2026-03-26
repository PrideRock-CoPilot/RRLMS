import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene02Dashboard: DemoSceneManifest = {
  id: "dashboard-priorities",
  title: "Dashboard Priorities",
  subtitle: "Show how the dashboard points the user toward the next decision quickly.",
  preview: "dashboard",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-dashboard-priorities",
  audienceTags: ["all-audiences", "operations"],
  routePath: "/",
  actorLabel: "Analyst",
  highlights: ["Pending approvals", "Upcoming deadlines", "Drill-in links"],
  narration:
    "The dashboard is the triage surface. It shows where approvals are waiting, where deadlines are tightening, and where the user should drill in next.",
  beats: [
    {
      id: "dashboard-urgency",
      title: "Open with urgency",
      body: "Start with the top summary cards so the audience immediately sees whether there is deadline pressure, review pressure, or both.",
      durationMs: 4800,
      highlights: ["Urgency cards", "At-risk work"],
      hotspots: [
        {
          id: "dashboard-metrics",
          label: "Operational summary",
          detail: "These metrics turn the dashboard into a decision surface, not just a landing page.",
          xPercent: 57,
          yPercent: 24,
        },
      ],
    },
    {
      id: "dashboard-approvals",
      title: "Move to pending approvals",
      body: "Then show the pending-approvals panel. It explains why the next route matters and gives the audience a clean handoff into live work.",
      durationMs: 6200,
      highlights: ["Pending approvals", "Focused next action"],
      hotspots: [
        {
          id: "dashboard-approvals-panel",
          label: "Pending approvals",
          detail: "The audience should see that the dashboard knows what work is waiting right now.",
          xPercent: 56,
          yPercent: 48,
          tone: "amber",
        },
      ],
    },
    {
      id: "dashboard-drill-in",
      title: "Use a drill-in link",
      body: "End by holding on the seeded submission and due-date pressure so the audience understands the goal is speed to the next decision, not manual scanning.",
      durationMs: 6000,
      highlights: ["Drill-in links", "Low-friction navigation"],
      hotspots: [
        {
          id: "dashboard-deadlines",
          label: "Seeded submission focus",
          detail: "The showcase record stays visible so the next cut into Requests feels motivated.",
          xPercent: 55,
          yPercent: 70,
          tone: "green",
        },
      ],
    },
  ],
};
