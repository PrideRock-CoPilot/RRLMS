import type { HelpDocumentManifest } from "../../../helpGuideTypes";

export const integrationReference: HelpDocumentManifest = {
  id: "integration-reference",
  title: "Integration Reference",
  summary: "API surfaces, integration boundaries, identity expectations, and operator-run demo tooling.",
  audience: "Engineers, support teams, platform operators",
  estimatedMinutes: 12,
  category: "technical",
  docPath: "docs/help/technical/integration-reference.md",
  sections: [
    {
      title: "Live walkthrough contract",
      paragraphs: [
        "Live walkthrough steps define a target route, optional tab query state, CSS selectors for guided anchors, and completion checks that can be evaluated on the current page.",
      ],
      bullets: [
        "Training links use `?training=<walkthroughId>&step=<stepId>`.",
        "Route-specific tab state stays in ordinary page query params like `tab=workflow`.",
        "Walkthrough content is read from typed manifests under the help-guide feature.",
      ],
    },
    {
      title: "Demo tooling contract",
      paragraphs: [
        "Showcase seed and narration generation are explicit operator workflows. They are intentionally separate from generic dummy seed and from app startup.",
      ],
      bullets: [
        "Use `python scripts/seed_showcase_demo.py` for curated showcase data.",
        "Use `video-studio\\video-studio.bat install-voice` and `video-studio\\video-studio.bat audio-kokoro` for the default offline Kokoro narration path.",
        "Use `video-studio\\video-studio.bat audio-validate` before regenerating assets and `cd video-studio && npm run ops:generate:help-demo-audio:missing -- --provider ...` when you only want missing scenes.",
        "Use `cd video-studio && python scripts/generate_help_demo_audio.py` when you need scene-specific generation or a custom Kokoro or Piper wrapper.",
        "Use `public/help-demo/audio/manifest.json` as the runtime media contract.",
      ],
    },
  ],
};
