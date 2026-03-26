import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const reportCatalogAndDefinitionsGuide: HelpDocumentManifest = {
  id: "report-catalog-and-definitions-guide",
  title: "Report Catalog and Definition Builder",
  summary: "How approved report definitions are found, started, and maintained without creating duplicate reporting work.",
  beginnerSummary:
    "Explains when to use Report Catalog, when to open the report form, and what each setup section controls before a submission starts.",
  audience: "Analysts, compliance leads, administrators",
  estimatedMinutes: 10,
  category: "manual",
  docPath: "docs/help/manuals/report-catalog-and-definitions-guide.md",
  sections: [
    {
      title: "Why Report Catalog exists",
      paragraphs: [
        "Report Catalog is the controlled start point for recurring reporting work. It prevents teams from inventing a new submission from scratch when an approved report definition already exists.",
        "Use catalog search first. If the report already exists, work from that definition. If it does not, only then move into configuration work.",
      ],
      bullets: [
        "Search by report name, report ID, payor, state, line of business, or regulatory body.",
        "Use Start Submission when a scheduled cycle begins and the definition is already approved.",
        "Use edit mode when the definition itself must change.",
      ],
    },
    {
      title: "What each setup section controls",
      paragraphs: [
        "The report form separates business setup from technical setup so changes stay reviewable. Read each section title literally and avoid making unrelated edits in the wrong section.",
      ],
      bullets: [
        "Basic information identifies the report and the reporting population.",
        "Schedule controls cadence, due timing, and calendar expectations.",
        "Layout and format capture the output structure and downstream delivery expectations.",
        "SQL and storage capture technical execution details that operators and engineers need later.",
        "Workflow ties the report to governed approval behavior instead of informal email routing.",
      ],
    },
    {
      title: "When to start a submission versus edit the definition",
      paragraphs: [
        "Starting a submission creates the work for the current cycle. Editing a definition changes the reusable template used for future work. New users should keep those actions separate.",
      ],
      bullets: [
        "Use Start Submission when the definition is still valid and a new cycle has begun.",
        "Edit the report when the schedule, workflow, layout, SQL, storage, or descriptive metadata is wrong or outdated.",
        "If you are unsure whether a requested change is one-time or permanent, clarify that before changing the catalog record.",
      ],
    },
  ],
};