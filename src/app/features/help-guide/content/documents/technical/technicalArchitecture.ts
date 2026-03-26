import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const technicalArchitecture: HelpDocumentManifest = {
  id: "technical-architecture",
  title: "Technical Architecture",
  summary: "Frontend, backend, runtime, identity, and data-flow design for the help experience and the broader app.",
  beginnerSummary:
    "Explains how the app is structured behind the scenes for engineers and support teams who need to troubleshoot it safely.",
  audience: "Engineers, architects, support engineers",
  estimatedMinutes: 16,
  category: "technical",
  docPath: "docs/help/technical/technical-architecture.md",
  sections: [
    {
      title: "Layered application structure",
      paragraphs: [
        "Pages compose route-level behavior, feature modules own business-facing UI behavior, and backend services and repositories keep business rules separate from persistence.",
      ],
      bullets: [
        "Help-center content now lives in typed manifests instead of one oversized content file.",
        "Training mode is route-aware and overlays real pages instead of duplicating business behavior inside mock JSX.",
        "Preview screens are intentionally separate from live walkthrough steps.",
      ],
    },
    {
      title: "Runtime and content boundaries",
      paragraphs: [
        "Help content uses deterministic dummy records only. Narration assets are static media resolved from a checked-in public manifest, while the app falls back to transcripts if audio is unavailable.",
      ],
      bullets: [
        "Databricks identity remains the production authentication source.",
        "Showcase seed remains explicit and operator-run.",
        "Audio generation is an offline content-preparation workflow, not an app-startup behavior.",
      ],
    },
  ],
};
