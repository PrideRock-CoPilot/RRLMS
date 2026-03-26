import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const roleOnboardingChecklists: HelpDocumentManifest = {
  id: "role-onboarding-checklists",
  title: "Role Onboarding Checklists",
  summary: "Role-specific onboarding checklists for new users, trainers, and support teams.",
  beginnerSummary:
    "Use this when onboarding someone new and you need a short list of what they must learn first for their role.",
  audience: "New users, trainers, support teams",
  estimatedMinutes: 8,
  category: "support",
  docPath: "docs/help/support/role-onboarding-checklists.md",
  sections: [
    {
      title: "Analyst onboarding",
      paragraphs: [
        "Analysts should be comfortable creating, updating, and tracking submission work before they are asked to present or troubleshoot the system.",
      ],
      bullets: [
        "Read First Day Quick Start.",
        "Complete the analyst submission-cycle walkthrough.",
        "Open one seeded submission in workflow and filing tabs.",
      ],
    },
    {
      title: "Reviewer and compliance onboarding",
      paragraphs: [
        "Reviewers need to understand assignment ownership, approval actions, and how clarification or rework affects the submission team.",
      ],
      bullets: [
        "Complete the reviewer approval-cycle walkthrough.",
        "Review approval history and audit log after acting on a seeded assignment.",
        "Understand when override reason capture is required.",
      ],
    },
    {
      title: "Admin and instructor onboarding",
      paragraphs: [
        "Admins and instructors should know how to prepare deterministic data, present the master demo, and recover from common support situations.",
      ],
      bullets: [
        "Run the showcase seed before live demos.",
        "Use the narrated demo for broad audiences.",
        "Use Support SOPs when a walkthrough record is missing or stale.",
      ],
    },
  ],
};
