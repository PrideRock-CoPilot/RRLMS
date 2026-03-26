import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const adminConfigurationGuide: HelpDocumentManifest = {
  id: "admin-configuration-guide",
  title: "Admin Configuration and Email Templates",
  summary: "Task-by-task guidance for the control-plane routes that shape app behavior without changing business records directly.",
  beginnerSummary:
    "Explains what each admin tab controls, when to use Email Templates, and how to make safe configuration changes that remain reviewable later.",
  audience: "Administrators, support operators, platform owners",
  estimatedMinutes: 11,
  category: "manual",
  docPath: "docs/help/manuals/admin-configuration-guide.md",
  sections: [
    {
      title: "Read admin surfaces as control planes",
      paragraphs: [
        "Admin Configuration and Email Templates change how the system behaves. They are not day-to-day execution queues. Treat them as controlled configuration surfaces with stronger expectations for documentation and review.",
      ],
      bullets: [
        "Dropdown Values and Holiday Calendars keep shared reference data accurate.",
        "Role Scopes and Access Control govern who can see and do what.",
        "Approval Policies, Notifications, and SLA Profiles shape workflow behavior.",
        "Operations is for explicit operator actions, not hidden startup behavior.",
      ],
    },
    {
      title: "How to use Email Templates safely",
      paragraphs: [
        "Email Templates is a separate route because notification copy needs its own review cycle. Create, duplicate, and test templates deliberately instead of editing the default template casually.",
      ],
      bullets: [
        "Set one template as default when that is the intended system-wide baseline.",
        "Duplicate before major edits if you need a safe branch for experimentation.",
        "Do not delete the default template until another approved template is ready.",
      ],
    },
    {
      title: "Admin habits that reduce risk",
      paragraphs: [
        "Configuration changes can affect many future records at once. The safest administrators explain intent, scope, and effective timing whenever they change shared rules.",
      ],
      bullets: [
        "Change one policy area at a time so the outcome stays traceable.",
        "Record why a configuration changed, not only that it changed.",
        "Use Help Center walkthroughs and demo seeds when training new admins instead of practicing on live production settings.",
      ],
    },
  ],
};