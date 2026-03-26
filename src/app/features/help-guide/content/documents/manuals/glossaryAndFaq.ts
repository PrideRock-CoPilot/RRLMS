import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const glossaryAndFaq: HelpDocumentManifest = {
  id: "glossary-and-faq",
  title: "Glossary And Frequent Questions",
  summary: "Plain-language definitions and answer-first guidance for the questions new users ask most often.",
  beginnerSummary:
    "Defines the core terms used across the app and answers common questions such as where to start, where approvals go, and what counts as audit evidence.",
  audience: "New users, trainers, cross-functional partners",
  estimatedMinutes: 7,
  category: "manual",
  docPath: "docs/help/manuals/glossary-and-faq.md",
  sections: [
    {
      title: "Core terms",
      paragraphs: [
        "RRLMS uses a small set of recurring terms. Learning those terms early makes every route easier to understand.",
      ],
      bullets: [
        "Submission: one governed reporting record for a specific cycle.",
        "Request: intake work that may or may not become submission work.",
        "Workflow state: the governed stage the record is currently in.",
        "Approval assignment: the person or role currently responsible for a decision.",
        "Attestation and evidence: structured proof recorded on the Filing surface.",
        "Audit event: a traceable system or operator action preserved for later review.",
      ],
    },
    {
      title: "Frequent beginner questions",
      paragraphs: [
        "When a new user says the app feels large, the answer is usually to start with the route that matches the question they are asking right now.",
      ],
      bullets: [
        "Where do I start? Dashboard first, then the queue or inbox that matches your role.",
        "Where do completed decisions go? Approval History.",
        "Where do I prove what changed? Submission Detail for record context and Audit Log for broader evidence.",
        "Where do I change shared settings? Admin Configuration or Email Templates, not a business record.",
      ],
    },
    {
      title: "When to ask for help",
      paragraphs: [
        "Use Help Center before improvising. It is faster to confirm the correct route than to clean up work that landed in the wrong place.",
      ],
      bullets: [
        "Open a walkthrough when you need guided practice.",
        "Open a manual when you need route-level explanation.",
        "Use Genie only after you understand which route or record you are asking about.",
      ],
    },
  ],
};