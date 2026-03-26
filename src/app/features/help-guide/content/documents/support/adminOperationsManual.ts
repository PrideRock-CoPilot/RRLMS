import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const adminOperationsManual: HelpDocumentManifest = {
  id: "admin-operations",
  title: "Admin and Operations Manual",
  summary: "Administrative controls, access management, automation, and support routines.",
  beginnerSummary:
    "Explains what administrators maintain, what should be changed carefully, and which tabs control roles, access, policies, and operations.",
  audience: "Administrators, operational support, platform owners",
  estimatedMinutes: 14,
  category: "support",
  docPath: "docs/help/support/admin-operations-manual.md",
  sections: [
    {
      title: "Use scoped roles as the primary access model",
      paragraphs: [
        "Production access should be managed through Databricks or Microsoft Entra groups mapped into scoped RRLMS roles. Direct user assignments are exceptions, not the default operating model.",
      ],
      bullets: [
        "Use role scopes for normal production access.",
        "Use direct assignments only for controlled exceptions.",
        "Review access requests with least-privilege decisions.",
        "Publish user agreements intentionally because they can gate access.",
      ],
    },
    {
      title: "Run operations explicitly",
      paragraphs: [
        "Seed flows, background automation, SLA scans, and demo preparation should always be operator-invoked. Nothing in this area should depend on app startup side effects.",
      ],
      bullets: [
        "Use the showcase seed for demos and training.",
        "Use the standard dummy seed for normal local and test environments.",
        "Use UI-volume seed only when you need large-list verification.",
      ],
    },
  ],
};
