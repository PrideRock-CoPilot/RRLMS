// Breadcrumbs: src > app > pages > help demo studio capture
// Purpose: Expose a shell-free runtime route for local help-demo capture and media generation.
// Public contract: Render the standalone capture runtime page used by demo operators.

import { HelpGuidePresentationRuntime } from "../features/help-guide/demo/HelpGuidePresentationRuntime";

export function HelpDemoStudioCapture() {
  return (
    <HelpGuidePresentationRuntime
      backLinkTo="/studio/help-demo"
      backLinkLabel="Back to Demo Studio"
      runtimeLabel="Studio Capture Runtime"
      runtimeTitle="Standalone Capture Timeline"
      runtimeDescription="This route is dedicated to local demo capture so operators can record or regenerate walkthrough media without relying on the main app shell."
    />
  );
}
