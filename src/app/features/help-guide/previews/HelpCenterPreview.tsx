import { PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function HelpCenterPreview() {
  return (
    <PreviewShell
      title="Help Center"
      subtitle="Keep manuals, live walkthroughs, and narrated demo assets close to the work."
      activeNav="Dashboard"
    >
      <div className="space-y-4">
        <PreviewPanel title="Help Surfaces">
          <PreviewTable
            columns={["Surface", "Purpose"]}
            rows={[
              ["Manuals", "Teach brand-new users where to start and how to work safely."],
              ["Live Walkthroughs", "Guide seeded real routes with step-specific instructions."],
              ["Narrated Demo", "Support department showcases with transcripts and audio assets."],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}
