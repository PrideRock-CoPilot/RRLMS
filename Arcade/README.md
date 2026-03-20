# RRLMS Arcade Workspace

Breadcrumbs: Arcade > README

## Purpose

Define the standalone arcade workspace that lives beside the enterprise application without mixing game code into the regulated product surface.

## Structure

- `FrontEnd/` owns the browser arcade client, cabinet hub, and game runtime.
- `BackEnd/` owns optional Python APIs for manifests, leaderboards, and future arcade services.

## Language Policy

- TypeScript is the default language for browser-playable cabinets.
- Python is reserved for tooling and backend services, not for running the in-browser game loop.
- Future non-TypeScript cabinets are allowed only if they compile into browser-safe assets such as WebAssembly bundles.

## Current Scope

- Standalone arcade frontend with its own build and dev commands.
- Thin Python backend surface for health and manifest endpoints.
- First cabinet foundation: `Deadline Dash`, an original side-scrolling score chase.

## Build Notes

- The arcade is intentionally isolated from the current RRLMS router and deployment settings.
- Build and test the arcade from within its own folders until an integration mode is chosen.