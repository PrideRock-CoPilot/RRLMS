# Technical Architecture

Breadcrumbs: docs > help > technical

## Purpose

This document explains how the Help Center fits into the broader application structure.

## Layered structure

- Routes stay in `src/app/routes.tsx`.
- Pages compose route-level behavior.
- Feature modules under `src/app/features/help-guide/` own help-specific UI and state.
- Backend operator workflows live in `backend/app/ops/`, `scripts/`, and the standalone `video-studio/scripts/` product folder.

## Help feature structure

The help experience is now separated into small, typed modules:

- typed manifests for documents, walkthroughs, demo scenes, and narration assets
- preview screens for training-safe mock visuals
- a training overlay that runs on real routes
- a narrated demo that prefers a checked-in public video manifest and falls back to the scene player plus public audio manifest

## Runtime boundaries

- Live walkthroughs operate on real routes with query params like `?training=<walkthroughId>&step=<stepId>`.
- Preview screens remain separate from real-route training behavior.
- Narration assets are static files under `public/help-demo/audio/`.
- Recorded presentation assets are static files under `public/help-demo/video/`.
- Audio generation is an offline content-preparation workflow, not an app-startup behavior.
- Video capture and muxing are also offline operator workflows and never run at app startup.
- The default offline voice path uses `video-studio/scripts/help_demo_kokoro_provider.py` plus an operator-only Python dependency file at `video-studio/requirements-help-demo-voice.txt`.

## Databricks alignment

The production authentication source remains Databricks-managed identity. Dummy seed and showcase seed flows remain explicit operator actions only.
