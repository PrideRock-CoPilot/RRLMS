# Integration Reference

Breadcrumbs: docs > help > technical

## Live walkthrough contract

Walkthrough steps define:

- a target route
- optional query state such as `tab=workflow`
- CSS selectors for guided anchors
- completion checks that explain what the user should confirm on the current page

Training links use this shape:

- `?training=<walkthroughId>&step=<stepId>`

## Demo tooling contract

The showcase demo depends on explicit operator workflows:

- `python scripts/seed_showcase_demo.py` prepares stable walkthrough records
- `powershell -File scripts/databricks_seed_showcase_demo.ps1` prepares the same dataset in Databricks
- `video-studio\video-studio.bat audio-validate` validates transcript anchors and existing media assets without rewriting files
- `cd video-studio && python scripts/generate_help_demo_audio.py` refreshes transcript sidecars and the public media manifest
- `video-studio\video-studio.bat video` records the seeded admin walkthrough, concatenates scene audio, writes captions, and refreshes the recorded presentation manifest
- `video-studio\video-studio.bat install-voice` installs the optional offline Kokoro generator
- `video-studio\video-studio.bat audio-kokoro` regenerates the checked-in Kokoro WAV scene assets
- `cd video-studio && npm run ops:generate:help-demo-audio:missing -- --provider ...` generates only missing scene assets when most WAV files already exist
- `/help/demo/fullscreen` prefers the compiled presentation when `public/help-demo/video/manifest.json` is ready and falls back to the scene player otherwise

## Runtime media contract

The app reads narration status from:

- `public/help-demo/audio/manifest.json`
- `public/help-demo/video/manifest.json`

Each scene entry maps:

- `sceneId`
- `sceneOrder`
- `title`
- `durationSeconds`
- `audioDurationMs`
- `transcriptPath`
- `transcriptUrl`
- `sourceDocumentPath`
- `sourceAnchor`
- `audioUrl`
- `provider`
- `voice`
- `generatorVersion`
- `status`
- `statusReason`

Transcript-first playback remains the fallback whenever audio is unavailable.
The default offline provider is now `video-studio/scripts/help_demo_kokoro_provider.py`, which caches model files outside the repo and writes real scene durations back into the manifest.
The recorded presentation manifest adds a single presentation contract with the compiled `videoUrl`, `captions`, and `transcriptUrl` so the Help Center can expose synchronized captions without starting playback.
