import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const userManual: HelpDocumentManifest = {
  id: "user-manual",
  title: "User Manual",
  summary: "Daily operating guide for analysts, reviewers, managers, and cross-functional partners.",
  beginnerSummary:
    "Walks through the normal reporting cycle in plain language, including where to start, what to update, and how to stay audit-safe.",
  audience: "Analysts, managers, compliance reviewers",
  estimatedMinutes: 12,
  category: "manual",
  docPath: "docs/help/manuals/user-manual.md",
  sections: [
    {
      title: "Read the shell before you drill into a record",
      paragraphs: [
        "The shell groups the product into daily work pages and administrative pages. Page titles and subtitles tell you what each route is responsible for before you act.",
      ],
      bullets: [
        "Dashboard answers what needs attention right now.",
        "Requests answers what intake work needs triage.",
        "Report Catalog answers where governed reporting work should start.",
        "Submission Queue answers where active work sits and who owns the next step.",
        "Approval Inbox answers what decisions are currently assigned to you.",
        "Approval History and Audit Log answer what already happened and how to prove it.",
      ],
    },
    {
      title: "Follow the normal submission cycle",
      paragraphs: [
        "Queue, detail, and inbox work together. Queue shows the pipeline, detail shows one record deeply, and inbox narrows to the approvals assigned to the active actor.",
      ],
      bullets: [
        "Start from Report Catalog when a new reporting cycle begins.",
        "Use Submission Detail for tasks, artifacts, comments, workflow, and filing governance.",
        "Use Filing to capture structured external events, attestations, evidence, and corrective actions.",
        "Use Approval Inbox to keep decision work separate from general queue scanning.",
        "Use Reports for quick operating summaries and Analytics for deeper pattern analysis.",
      ],
    },
    {
      title: "Stay audit-safe",
      paragraphs: [
        "RRLMS is built for governed workflows. Every note, approval action, and filing record should be understandable to someone reading the history later.",
      ],
      bullets: [
        "Write comments that explain action and decision context.",
        "Use structured filing records instead of burying regulator events in free text.",
        "Provide override reasons whenever override mode is used.",
        "Link evidence to approved storage instead of copying sensitive content into notes.",
      ],
    },
  ],
};
