# RRLMS Splash Screen

Breadcrumbs: src > app > components > SPLASH README

## Purpose

Describe the SPLASH README contract and maintenance guidance for this repository area.


## Overview

Unified startup screen for the Regulatory Reporting Lifecycle Management System (RRLMS). The splash performs all startup work (health check, access prefetch, dashboard prefetch) in one branded screen, replacing what was previously three separate loading states.

## Design Philosophy

- **Enterprise-grade**: Clean, authoritative visual language appropriate for regulatory compliance software
- **Brand-aligned**: Uses the AmeriHealth Caritas official palette from `brand.ts`
- **Work-during-splash**: Startup tasks run in parallel behind the splash animation
- **Accessible**: Respects motion preferences and provides clear status updates

## Features

### Startup Tasks

The splash accepts an array of `StartupTask` objects. Each task has a `phase` and a `run` function:

1. **health** — Validates the backend database connection and schema (`/api/health`)
2. **access** — Prefetches user identity and access policy (`/api/me/access`), pre-seeds the request cache
3. **dashboard** — Prefetches dashboard data (`/api/dashboard`), pre-seeds the request cache

The health check runs first (blocking). Access and dashboard run in parallel after health passes. Non-health failures are non-blocking — pages will retry on mount.

### Visual Elements

1. **Brand Lockup**: Uses `BrandLockup` component with AmeriHealth Caritas identity
2. **Progress Bar**: Reflects real task completion (not a timer)
3. **Phase Checklist**: Shows checkmarks as each startup phase completes
4. **Status Messages**: Contextual labels driven by the active phase

## Technical Implementation

### Component API

```typescript
type StartupPhase = "health" | "access" | "dashboard";

type StartupTask = {
  phase: StartupPhase;
  run: () => Promise<void>;
};

interface SplashProps {
  tasks: StartupTask[];
  onComplete: () => void;
  onError: (phase: StartupPhase, error: unknown) => void;
}
```

### Usage

Integrated in `src/app/App.tsx`:

```typescript
<Splash
  tasks={startupTasks}
  onComplete={handleSplashComplete}
  onError={handleSplashError}
/>
```

### Cache Pre-seeding

Access and dashboard data are written to the request cache during startup via `setReadCacheEntry()`. When `Layout` and `Dashboard` mount, `useTrackedCachedResource` finds the cache entry and renders immediately — no additional loading screen.
  - 90-100%: "Ready"
### Timing

- **Minimum display**: 1.2 seconds (for visual polish even when API is fast)
- **Progress**: Driven by real task completion counts, not a fixed timer
- **Fade out**: 500ms opacity transition after all tasks complete

### Z-Index

Uses `z-[9999]` to ensure splash appears above all other content during initial load.

## Customization

### Add New Startup Task

Add an entry to the `startupTasks` array in `App.tsx` with a new `StartupPhase` value and add matching label in `PHASE_LABELS` in `Splash.tsx`.

### Skip Splash (Development)

Enable presentation mode via URL `?presentation=1` or localStorage to bypass the splash entirely.

## Maintenance Notes

### Alignment with AGENTS.md

- Keeps component small and focused (single responsibility)
- No business logic buried in UI — tasks are injected from App.tsx
- Uses brand tokens from `brand.ts`
- Self-contained with explicit typed props interface
- No external animation libraries

## File Location

```
src/app/components/Splash.tsx
```
