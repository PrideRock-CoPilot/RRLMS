import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const supportSopPlaybooks: HelpDocumentManifest = {
  id: "support-sop-playbooks",
  title: "Support SOP Playbooks",
  summary: "Repeatable incident checks and recovery playbooks for support and platform teams.",
  beginnerSummary:
    "Gives support teams a safe order of operations for diagnosing issues before making manual corrections.",
  audience: "Support engineers, administrators, platform operators",
  estimatedMinutes: 11,
  category: "support",
  docPath: "docs/help/support/support-sop-playbooks.md",
  sections: [
    {
      title: "Triage before manual correction",
      paragraphs: [
        "Support playbooks should focus on identity, workflow state, filing governance, export behavior, and Databricks connectivity before any manual intervention is attempted.",
      ],
      bullets: [
        "Confirm route access and actor role first.",
        "Confirm the underlying dummy or showcase seed was run intentionally.",
        "Confirm whether the problem is content, state, or permissions.",
      ],
    },
    {
      title: "Demo and training support",
      paragraphs: [
        "Training incidents usually come from missing seed data, a route opened under the wrong role, or audio assets that were not generated for the current environment.",
      ],
      bullets: [
        "Use the live walkthrough overlay to confirm the expected route and target selectors.",
        "Use the narration asset manifest to confirm scene coverage and asset status.",
        "Re-run showcase seed instead of mutating demo records by hand.",
      ],
    },
  ],
};
