import { PreviewBadge, PreviewPanel, PreviewShell, PreviewTable } from "./previewShell";

export function AdminPreview() {
  return (
    <PreviewShell
      title="Admin Configuration"
      subtitle="Close the story on managed access, policy controls, and explicit operations."
      activeNav="Admin"
    >
      <div className="space-y-4">
        <PreviewPanel title="Pending Access Reviews">
          <PreviewTable
            columns={["Request", "Requested Role", "Requester", "State"]}
            rows={[
              ["access-demo-evelyn-rivera", "ANALYST", "Evelyn Rivera", <PreviewBadge key="1" label="Pending" tone="amber" />],
              ["access-demo-marcus-reed", "MANAGER", "Marcus Reed", <PreviewBadge key="2" label="Pending" tone="amber" />],
            ]}
          />
        </PreviewPanel>
      </div>
    </PreviewShell>
  );
}
