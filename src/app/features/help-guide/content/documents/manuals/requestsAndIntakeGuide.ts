import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const requestsAndIntakeGuide: HelpDocumentManifest = {
  id: "requests-and-intake-guide",
  title: "Requests and Intake Guide",
  summary: "How to triage incoming work safely before it becomes governed submission work.",
  beginnerSummary:
    "Explains what belongs in Requests, how to tell ad hoc work from managed access work, and when intake should move into the reporting flow.",
  audience: "Analysts, intake coordinators, managers",
  estimatedMinutes: 8,
  category: "manual",
  docPath: "docs/help/manuals/requests-and-intake-guide.md",
  sections: [
    {
      title: "When to open Requests",
      paragraphs: [
        "Requests is the intake workspace. Open it when someone is asking for work to be started, changed, clarified, or access-reviewed before a governed submission record exists.",
        "This route is for triage, not final reporting execution. Once work is approved to move forward, the team should transition into the catalog or submission surfaces instead of managing the whole process from intake notes.",
      ],
      bullets: [
        "Use ad hoc requests for business questions, changes, and one-off reporting needs.",
        "Use managed access requests when someone needs role or scope changes.",
        "Keep the intake detail specific enough that the next owner can act without re-interviewing the requester.",
      ],
    },
    {
      title: "Triage decisions new users should understand",
      paragraphs: [
        "A good triage pass answers four questions: what was requested, who asked, how urgent it is, and whether the work should become submission activity, configuration work, or a support follow-up.",
      ],
      bullets: [
        "If the request starts or changes a reporting cycle, send the next action into Report Catalog or Submission Queue.",
        "If the request is asking for permissions, keep it in the access-review path until a reviewer approves or denies it.",
        "If the request is incomplete, update intake notes before handing it off.",
        "If the request is not reporting work, close it with a clear explanation instead of leaving it ambiguous in the queue.",
      ],
    },
    {
      title: "Safe operating habits",
      paragraphs: [
        "Requests often become the first evidence an auditor or support partner reads. Treat the intake record as the clean origin of the work, not a scratchpad.",
      ],
      bullets: [
        "Write requester-facing facts, not shorthand that only one analyst understands.",
        "Capture escalation reasons when urgency changes.",
        "Do not duplicate the same explanation again later if the request already documents it well.",
      ],
    },
  ],
};