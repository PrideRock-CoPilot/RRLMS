# Demo Studio Workflow

Breadcrumbs: docs > help > demo

## Purpose

The studio layer now supports two separate local authoring surfaces. Operators can open a generic standalone video studio product for ad hoc recordings from any screen or app, or open the help-demo workspace when they need the deterministic RRLMS showcase and checked-in master script workflow.

## Local studio surfaces

- Generic standalone product entry: `/video-studio/frontend/index.html`
- In-app launch route: `/studio/video`
- Demo workspace: `/studio/help-demo`
- Standalone capture runtime: `/studio/help-demo/capture?presentation=1`
- Capture-safe generator route: `/studio/help-demo/capture?capture=1&presentation=1`

## Suggested operator flow

1. Start the local app and open `/video-studio/frontend/index.html` when you want the decoupled reusable recording workspace, or `/studio/help-demo` when you need the deterministic showcase workflow.
2. In the generic studio, click `Start screen recording`. The browser will open a native chooser, similar to Teams, so the operator can pick a browser tab, application window, or full screen.
3. If you want a deterministic clean-room help-demo capture instead, open `/studio/help-demo/capture?presentation=1` in a separate window.
4. Use the built-in screen recorder or import a previously recorded local video.
5. Add timed cues in the transcript editor and export a local WebVTT or timed transcript file after the live demonstration is complete.
6. Tune the browser voice preview by changing the selected voice, rate, pitch, and volume. These settings are saved with the local timing project JSON.
7. Save the cue timing as a local project JSON file if you want to pause and resume the edit later, or import an existing VTT/project file back into the studio.
8. Upload a screenshot or capture a frame from the recorded video, mark it up locally, and export a PNG if you need annotated stills for guides or slide decks.
9. In the help-demo workspace, review the selected scene preview and edit the local transcript draft for the checked-in master script.
10. Download the combined markdown draft and promote the approved copy into `docs/help/demo/master-demo-script.md`.
11. Rebuild the checked-in narration and media assets from the standalone product:

```powershell
video-studio\video-studio.bat audio-kokoro
video-studio\video-studio.bat video
```

## Why this exists

- It isolates demo production from the main user-facing help center.
- It gives operators a generic local video app that can run from its own standalone frontend entry and record any chosen tab, app window, or screen.
- It avoids route-loading flashes and other app-shell artifacts during capture.
- It gives operators a stable local workspace for transcript revision and future recuts.
- It supports live recordings where text and caption timing are added after the demo has already been captured.
- It supports round-tripping local caption timing through WebVTT and project JSON files.
- It lets operators preview and adjust narration voice settings before formal audio regeneration.
- It supports screenshot markup from uploaded stills or captured video frames.
- It keeps the deterministic dummy-data storyline reusable for training, onboarding, and executive demos.

## Standalone product development

- Start the standalone video studio directly with `npm run dev:video-studio`.
- Build the standalone video studio directly with `npm run build:video-studio`.
- Install offline narration dependencies with `video-studio\video-studio.bat install-voice`.
- Run narration generation with `video-studio\video-studio.bat audio-kokoro` or `cd video-studio && npm run ops:generate:help-demo-audio:kokoro`.
- Run presentation recording with `video-studio\video-studio.bat video` or `cd video-studio && npm run ops:generate:help-demo-video`.
- The product entry file is `video-studio/frontend/index.html`.
- The product source tree lives under `video-studio/frontend/src/` with separate `components/`, `pages/`, `providers/`, and `types/` folders.
- Product-local backend code lives under `video-studio/backend/`.
- Product-local docs live under `video-studio/docs/`.
- The standalone product is its own installable npm workspace rooted at `video-studio/`.