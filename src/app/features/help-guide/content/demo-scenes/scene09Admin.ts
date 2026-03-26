import type { DemoSceneManifest } from "../../helpGuideTypes";

export const scene09Admin: DemoSceneManifest = {
  id: "admin-controls",
  title: "Admin Controls And Close",
  subtitle: "Close on managed access and governed administration without code changes.",
  preview: "admin",
  transcriptPath: "docs/help/demo/master-demo-script.md#scene-admin-controls",
  audienceTags: ["administrators", "close"],
  routePath: "/admin-config?tab=access",
  actorLabel: "Admin",
  highlights: ["Managed access", "Controlled operations", "Narrated help"],
  narration:
    "Administrative controls manage access, policies, and operational settings without changing application code. That keeps governance close to the work while preserving clear ownership and review paths.",
  beats: [
    {
      id: "admin-access",
      title: "Close on managed access",
      body: "Start the final scene with access review so the audience sees a concrete example of governed administration.",
      durationMs: 5000,
      highlights: ["Managed access", "Least privilege"],
      hotspots: [
        {
          id: "admin-access-tab",
          label: "Access review",
          detail: "The audience should leave knowing access is governed, reviewable, and traceable.",
          xPercent: 58,
          yPercent: 30,
        },
      ],
    },
    {
      id: "admin-operations",
      title: "Show controlled operations",
      body: "Then point to governed operations and policy controls. This reinforces that administrators can maintain the app without changing code or bypassing audit trails.",
      durationMs: 5000,
      highlights: ["Policies", "Operations", "No code changes"],
      hotspots: [
        {
          id: "admin-controls",
          label: "Governed configuration",
          detail: "Configuration, policies, and review workflows stay inside controlled admin surfaces.",
          xPercent: 73,
          yPercent: 52,
          tone: "amber",
        },
      ],
    },
    {
      id: "admin-help-close",
      title: "End on reusable enablement",
      body: "Finish by reminding the audience that the same deterministic dummy data story can be reused safely across onboarding, training, and executive presentation.",
      durationMs: 5000,
      highlights: ["Reusable enablement", "Cross-department safe"],
      hotspots: [
        {
          id: "admin-help",
          label: "Help program",
          detail: "The same seed, transcript, and demo route can be reused for onboarding and department showcases.",
          xPercent: 50,
          yPercent: 74,
          tone: "green",
        },
      ],
    },
  ],
};
