import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const approvalHistoryAndAuditGuide: HelpDocumentManifest = {
  id: "approval-history-and-audit-guide",
  title: "Approval History, Audit Log, Reports, and Analytics",
  summary: "Explains where to review completed decisions, system evidence, and leadership-level reporting without mixing those jobs together.",
  beginnerSummary:
    "Answers the common question of which page to open for assigned work, completed approvals, system evidence, dashboard-style reporting, and deeper analytics.",
  audience: "Managers, compliance users, administrators, auditors",
  estimatedMinutes: 8,
  category: "manual",
  docPath: "docs/help/manuals/approval-history-and-audit-guide.md",
  sections: [
    {
      title: "Know the difference between current work and historical evidence",
      paragraphs: [
        "Approval Inbox is for work still assigned to you. Approval History is for decisions that already happened. Audit Log is for broader system evidence and traceability across governed events.",
      ],
      bullets: [
        "Open Approval Inbox when you need to act now.",
        "Open Approval History when you need to confirm how a decision resolved.",
        "Open Audit Log when you need broader evidence about who changed what and when.",
      ],
    },
    {
      title: "Reports versus Analytics",
      paragraphs: [
        "Both routes summarize the business, but they answer different questions. Reports is the quicker leadership-facing operational summary. Analytics is the deeper exploration surface when trends, metrics, or patterns need more analysis.",
      ],
      bullets: [
        "Use Reports for presentation-friendly status summaries and quick export views.",
        "Use Analytics for drilling into patterns and metrics beyond one record or queue.",
        "Do not expect either route to replace the governed evidence captured on the submission record itself.",
      ],
    },
    {
      title: "What auditors and reviewers usually need",
      paragraphs: [
        "Most evidence requests need both narrative and structure: the record-level context from Submission Detail plus the broader trail from Approval History or Audit Log.",
      ],
      bullets: [
        "Start with the submission record for business context.",
        "Use Approval History to verify who approved, denied, or escalated a step.",
        "Use Audit Log to prove system-level changes and operator actions.",
      ],
    },
  ],
};