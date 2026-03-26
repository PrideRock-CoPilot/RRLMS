import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const helpProgramAgentRoster: HelpDocumentManifest = {
  id: "help-program-agent-roster",
  title: "Help Program Agent Roster",
  summary: "Ownership map for the agent identities responsible for planning and implementing the help program.",
  audience: "Engineers, maintainers, project leads",
  estimatedMinutes: 5,
  category: "support",
  docPath: "docs/help/support/help-program-agent-roster.md",
  sections: [
    {
      title: "Functional ownership",
      paragraphs: [
        "The help program is organized around clear functional roles so a human maintainer can understand who owns content, live walkthrough behavior, seed data, narration, and verification.",
      ],
      bullets: [
        "Help Program Architect owns information architecture, terminology, and acceptance criteria.",
        "New User Learning Designer owns beginner-safe manuals and onboarding cutdowns.",
        "Live Walkthrough Engineer owns training mode on real routes.",
        "Demo Data and Scenario Engineer owns deterministic showcase records and scripts.",
        "Voice and Media Engineer owns narration assets and transcript parity.",
        "Verification and Accessibility Lead owns build, tests, and dummy-data validation.",
      ],
    },
  ],
};
