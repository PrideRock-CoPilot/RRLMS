/**
 * Breadcrumbs: src > app > features > help-guide > help guide narrated demo
 * Purpose: Render the shared narrated demo experience inside the Help Center using the same timed player as the immersive full-screen route.
 * Public contract: Exports the embedded narrated demo panel used by the in-app Help Guide.
 */
import { HelpGuideDemoPlayer } from "./demo/HelpGuideDemoPlayer";

export function HelpGuideNarratedDemo() {
  return <HelpGuideDemoPlayer variant="embedded" />;
}
