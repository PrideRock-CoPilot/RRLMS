import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const firstDayQuickStart: HelpDocumentManifest = {
  id: "first-day-quick-start",
  title: "First Day Quick Start",
  summary: "Start here if you have never used RRLMS before and need plain-language orientation.",
  beginnerSummary:
    "Explains what the app does, where work appears, and which page to open first for the most common tasks.",
  audience: "New users, trainers, cross-functional partners",
  estimatedMinutes: 6,
  category: "manual",
  docPath: "docs/help/manuals/first-day-quick-start.md",
  sections: [
    {
      title: "What RRLMS is for",
      paragraphs: [
        "RRLMS is the workspace where regulatory reporting work is tracked from intake through submission, approval, filing evidence, analytics, and audit review.",
        "Most users do not need every page on day one. The safest starting pattern is Dashboard first, then the queue or inbox that matches your role.",
      ],
      bullets: [
        "Use Dashboard to see what needs attention now.",
        "Use Requests to triage intake work before it becomes submission work.",
        "Use Report Catalog to start a new submission from an approved definition.",
        "Use Submission Detail when you need the full record-level workspace for one submission.",
        "Use Approval History and Audit Log when you need evidence about what already happened.",
        "Use Help Center whenever you need guided practice or definitions.",
      ],
    },
    {
      title: "How to know where to begin",
      paragraphs: [
        "Think of the app as three connected work areas: intake, active reporting work, and governed review. Your role determines which one you use most often.",
      ],
      bullets: [
        "Analysts usually begin in Submission Queue or Requests.",
        "Managers and compliance reviewers usually begin in Approval Inbox.",
        "Administrators usually begin in Admin Configuration.",
        "People presenting trends usually begin in Reports or Analytics.",
        "Anyone presenting or practicing safely should begin in Help Center.",
      ],
    },
    {
      title: "How to practice safely",
      paragraphs: [
        "The live walkthroughs use deterministic dummy records and training query parameters. That lets new users learn on real pages without touching production business data.",
      ],
      bullets: [
        "Use the master walkthrough when you want the full end-to-end story.",
        "Use the role cutdowns when you only need your day-to-day surface.",
        "Use the narrated demo when you are presenting the product to another department.",
      ],
    },
  ],
};
