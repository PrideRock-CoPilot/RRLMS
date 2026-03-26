import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const submissionDetailGuide: HelpDocumentManifest = {
  id: "submission-detail-guide",
  title: "Submission Detail Guide",
  summary: "Explains the five submission tabs so new users know where to read, update, and prove work on one governed record.",
  beginnerSummary:
    "Breaks down Overview, Workflow, Work Items, Filing, and Activity in plain language so users stop guessing where an action belongs.",
  audience: "Analysts, reviewers, compliance users",
  estimatedMinutes: 9,
  category: "manual",
  docPath: "docs/help/manuals/submission-detail-guide.md",
  sections: [
    {
      title: "Start with the header and status strip",
      paragraphs: [
        "Submission Detail is the single-record workspace for active reporting work. Before you click a tab, read the header: report name, submission ID, due timing, current step, owner, and counts all tell you the current state of the record.",
      ],
      bullets: [
        "Overview gives the record summary and the context a new owner needs first.",
        "Workflow is for governed assignments, reminders, escalations, and approval actions.",
        "Work Items is for the operational to-do list connected to the submission.",
        "Filing is for attestations, evidence, external events, and corrective actions.",
        "Activity is the historical narrative of comments and actions.",
      ],
    },
    {
      title: "How to choose the right tab",
      paragraphs: [
        "If the question is 'what is this record,' start in Overview. If it is 'who owns the next governed decision,' use Workflow. If it is 'what operational work remains,' use Work Items. If it is 'what was filed or evidenced,' use Filing. If it is 'what happened over time,' use Activity.",
      ],
      bullets: [
        "Do not hide filing evidence inside comments when Filing has a structured place for it.",
        "Do not use Workflow notes as a substitute for task management when Work Items fits better.",
        "Use Activity when you need to explain why something changed or when a reviewer needs history.",
      ],
    },
    {
      title: "Audit-safe behavior inside one record",
      paragraphs: [
        "A submission should be understandable to the next approver and to a later auditor. The safest pattern is to record each event in the tab designed for that event instead of piling everything into free text.",
      ],
      bullets: [
        "Keep reasons specific when taking approval or override actions.",
        "Use linked evidence and structured filing entries whenever possible.",
        "Leave Activity comments that explain decisions, not just that a step was completed.",
      ],
    },
  ],
};