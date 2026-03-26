/**
 * Breadcrumbs: src > app > features > help-guide > help guide content
 * Purpose: Preserve the legacy help-guide content import surface while delegating to the typed manifest registry.
 * Public contract: Re-exports typed help documents, walkthroughs, and demo scenes for existing help-guide callers.
 */
export type {
  DemoSceneManifest as DemoSlide,
  HelpDocumentCategory,
  HelpDocumentManifest as HelpDocument,
  NarrationAssetManifest,
  PreviewScreenKind as DemoScreenKind,
  WalkthroughManifest as WalkthroughTopic,
} from "./helpGuideTypes";
export {
  getDefaultHelpDocument,
  getDefaultWalkthrough,
  HELP_DEMO_SCENES as HELP_DEMO_SLIDES,
  HELP_DOCUMENTS,
  HELP_WALKTHROUGHS,
} from "./helpGuideRegistry";
