# Narration Pipeline

Breadcrumbs: docs > help > demo

## Purpose

This pipeline prepares transcript sidecars and optional offline audio assets for the Help Center narrated demo.

For the standalone local authoring workflow, use the studio surfaces described in `docs/help/demo/studio-workflow.md`.

## Default contract

- provider label: `kokoro`
- default voice: `af_heart`
- default Kokoro speed: `0.92`
- default sentence pause: `260ms`
- default max chunk length: `180` characters
- runtime manifest: `public/help-demo/audio/manifest.json`
- runtime manifest version: `2`
- transcript source: `docs/help/demo/master-demo-script.md`
- fullscreen route: `/help/demo/fullscreen`
- playback model: scene audio with timed beat overlays and transcript-first fallback
- Kokoro model cache: `%LOCALAPPDATA%\RRLMS\video-studio\kokoro` on Windows or `~/.cache/rrlms/video-studio/kokoro` on other environments

## What is checked in

- the transcript source markdown in `docs/help/demo/master-demo-script.md`
- the runtime manifest in `public/help-demo/audio/manifest.json`
- any generated transcript sidecars and WAV assets that the team chooses to keep current for the shared demo experience

## Validate the scene contract before regeneration

```powershell
video-studio\video-studio.bat audio-validate
```

This validates transcript anchors and reports which scenes are still transcript-only without rewriting files.

## Refresh transcript sidecars and the pending manifest

```powershell
cd video-studio
python scripts/generate_help_demo_audio.py
```

## Regenerate one scene only

```powershell
cd video-studio
python scripts/generate_help_demo_audio.py --scene-id workflow-runtime
```

This is the safest path after editing one section of the master demo transcript.

## Install the offline Kokoro generator

```powershell
cd video-studio
python -m pip install -r requirements-help-demo-voice.txt
```

## Generate audio with the repo-owned Kokoro provider

```powershell
video-studio\video-studio.bat audio-kokoro
```

This command downloads the Kokoro ONNX model files into the local operator cache if they are missing, regenerates scene WAV files under `public/help-demo/audio/`, and rewrites the runtime manifest with real scene durations.

The checked-in defaults are tuned for a slower delivery with more audible pauses between sentences so the narrated demo sounds less rushed during the executive-summary and cross-role walkthroughs.

## Generate only missing scenes

```powershell
cd video-studio
npm run ops:generate:help-demo-audio:missing -- --provider kokoro --provider-command python --provider-args-template "scripts/help_demo_kokoro_provider.py --voice {voice} --output {output} --text-file {text_file}"
```

Use this after adding one or two new scenes when most assets are already present.

## Generate audio with Piper

```powershell
npm run ops:generate:help-demo-audio:piper -- `
  --voice en_US-lessac-medium `
  --provider-command piper `
  --piper-model C:\models\en_US-lessac-medium.onnx
```

## Generate audio with a Kokoro wrapper

The standalone video-studio product now includes a Kokoro provider at `video-studio/scripts/help_demo_kokoro_provider.py`. If you need a custom wrapper for another Kokoro runtime, point `--provider-command` at that wrapper and keep the same `--voice`, `--output`, and `--text-file` contract.

```powershell
cd video-studio
python scripts/generate_help_demo_audio.py `
  --provider kokoro `
  --voice af_heart `
  --provider-command python `
  --provider-args-template "scripts/help_demo_kokoro_provider.py --voice {voice} --output {output} --text-file {text_file}"
```

## Operator rules

- keep narration generation offline and explicit
- keep transcript and audio scene ids aligned with the checked-in scene contract in `video-studio/scripts/generate_help_demo_audio.py`
- keep spoken copy short enough to sound natural when synthesized
- keep scene beats aligned with the fullscreen player overlays
- keep model assets in the operator cache, not in the runtime bundle
- do not edit the public manifest by hand when the script can rebuild it
- use `--scene-id` for one-scene refresh instead of regenerating everything unnecessarily
- use validate mode when you need to confirm transcript-anchor parity without changing checked-in files
