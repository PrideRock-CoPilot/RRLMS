import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene03Requests: DemoSceneManifest = {
  id: "requests-intake",
  title: "Requests Intake",
  subtitle: "Show that work begins with governed intake before downstream execution starts.",
  preview: "requests",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-requests-intake",
  audienceTags: ["operations", "intake"],
  routePath: "/requests?tab=adhoc",
  actorLabel: "Analyst",
  highlights: ["Ad hoc requests", "Report changes", "Correspondence"],
  narration:
    "Requests is the intake workspace. This is where ad hoc asks, report changes, and regulator correspondence are captured before downstream work begins.",
  beats: [
    {
      id: "requests-queue",
      title: "Show intake before execution",
      body: "Open on the request queue and let the landing read before the pointer moves. The audience should see that work often begins as intake, not as a submission.",
      durationMs: 4200,
      highlights: ["Intake first", "Operational traceability"],
      hotspots: [
        {
          id: "requests-table",
          label: "Ad hoc queue",
          detail: "This queue shows incoming regulator asks and internal intake before they become active reporting work.",
          xPercent: 63,
          yPercent: 48,
        },
      ],
    },
    {
      id: "requests-correspondence",
      title: "Show structured correspondence",
      body: "Point out that the request record can hold structured correspondence, which keeps key regulator context attached to the work instead of scattered across channels.",
      durationMs: 7000,
      highlights: ["Correspondence", "Attached context"],
      hotspots: [
        {
          id: "requests-detail",
          label: "Request details",
          detail: "The audience should see that intake carries enough detail to support downstream work.",
          xPercent: 72,
          yPercent: 26,
          tone: "blue",
        },
      ],
    },
    {
      id: "requests-downstream",
      title: "Bridge into downstream work",
      body: "Close on the queue row itself. That final hold makes the transition into the controlled report catalog feel like the next governed step instead of a jump cut.",
      durationMs: 6800,
      highlights: ["Upstream to downstream", "Shared story"],
      hotspots: [
        {
          id: "requests-status",
          label: "Request status",
          detail: "Status gives the audience a clear bridge into the catalog and submission screens.",
          xPercent: 46,
          yPercent: 66,
          tone: "green",
        },
      ],
    },
  ],
};
