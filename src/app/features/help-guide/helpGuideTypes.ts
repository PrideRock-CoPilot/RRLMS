/**
 * Breadcrumbs: src > app > features > help-guide > help guide types
 * Purpose: Define the typed content contracts that drive the help center, live walkthroughs, and narrated demo.
 * Public contract: Exports the manifest types consumed by help-guide content, preview screens, and training-mode UI.
 */
export type HelpDocumentCategory = "manual" | "support" | "technical";

export type PreviewScreenKind =
  | "dashboard"
  | "requests"
  | "catalog"
  | "submission-queue"
  | "submission-overview"
  | "submission-workflow"
  | "filing-governance"
  | "approval-inbox"
  | "reports-analytics"
  | "analytics"
  | "admin"
  | "help-center";

export type HelpDocumentSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type HelpDocumentManifest = {
  id: string;
  title: string;
  summary: string;
  beginnerSummary?: string;
  audience: string;
  estimatedMinutes: number;
  category: HelpDocumentCategory;
  docPath: string;
  sections: HelpDocumentSection[];
};

export type WalkthroughTarget = {
  label: string;
  selector: string;
};

export type WalkthroughCompletionCheck = {
  label: string;
  selector?: string;
  expectation?: string;
};

export type WalkthroughStep = {
  id: string;
  title: string;
  body: string;
  actorRole: "ADMIN" | "ANALYST" | "MANAGER" | "COMPLIANCE";
  audienceTags: string[];
  route: string;
  preview: PreviewScreenKind;
  notes?: string[];
  targets?: WalkthroughTarget[];
  completionChecks?: WalkthroughCompletionCheck[];
};

export type WalkthroughManifest = {
  id: string;
  title: string;
  summary: string;
  persona: string;
  durationMinutes: number;
  docPath: string;
  preview: PreviewScreenKind;
  steps: WalkthroughStep[];
};

export type DemoSceneManifest = {
  id: string;
  title: string;
  subtitle: string;
  preview: PreviewScreenKind;
  highlights: string[];
  narration: string;
  transcriptPath: string;
  audienceTags: string[];
  routePath: string;
  actorLabel: string;
  beats: DemoSceneBeat[];
};

export type DemoSceneHotspot = {
  id: string;
  label: string;
  detail: string;
  xPercent: number;
  yPercent: number;
  tone?: "blue" | "amber" | "green" | "rose";
};

export type DemoSceneBeat = {
  id: string;
  title: string;
  body: string;
  durationMs: number;
  highlights?: string[];
  hotspots?: DemoSceneHotspot[];
};

export type NarrationAssetEntry = {
  sceneId: string;
  sceneOrder: number;
  title: string;
  durationSeconds: number;
  audioDurationMs: number;
  transcriptPath: string;
  transcriptUrl: string;
  sourceDocumentPath: string;
  sourceAnchor: string;
  audioUrl: string | null;
  provider: "kokoro" | "piper";
  voice: string;
  modelId?: string;
  generatorVersion?: string;
  status: "ready" | "pending_generation";
  statusReason?: string;
  warnings?: string[];
};

export type NarrationAssetManifest = {
  version: number;
  generatedAt: string;
  defaultProvider: "kokoro" | "piper";
  defaultVoice: string;
  warnings?: string[];
  scenes: NarrationAssetEntry[];
};

export type HelpDemoVideoCaptionTrack = {
  kind: "captions" | "subtitles";
  label: string;
  srclang: string;
  src: string;
  default?: boolean;
};

export type HelpDemoVideoPresentation = {
  presentationId: string;
  title: string;
  summary: string;
  durationSeconds: number;
  videoUrl: string | null;
  posterUrl?: string | null;
  transcriptPath: string;
  transcriptUrl: string;
  sourceDocumentPath: string;
  sourceAnchor?: string;
  captions: HelpDemoVideoCaptionTrack[];
  status: "ready" | "pending_generation";
  statusReason?: string;
  warnings?: string[];
};

export type HelpDemoVideoManifest = {
  version: number;
  generatedAt: string;
  warnings?: string[];
  presentation: HelpDemoVideoPresentation;
};
