/**
 * Breadcrumbs: src > app > pages > HelpDemoFullscreen
 * Purpose: Render the immersive full-screen Help Center demo route with animated beats and timed narration.
 * Public contract: Exports the full-screen demo page used for department showcases and end-to-end product walkthroughs.
 */
import { HelpGuideDemoPlayer } from "../features/help-guide/demo/HelpGuideDemoPlayer";

export function HelpDemoFullscreen() {
  return <HelpGuideDemoPlayer variant="fullscreen" />;
}
