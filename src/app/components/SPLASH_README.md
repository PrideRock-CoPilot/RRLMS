# RRLMS Splash Screen

Breadcrumbs: src > app > components > SPLASH README

## Purpose

Describe the SPLASH README contract and maintenance guidance for this repository area.


## Overview

Professional splash screen component for the Regulatory Reporting Lifecycle Management System (RRLMS). Displays on initial app load to provide brand presence and smooth loading experience.

## Design Philosophy

- **Enterprise-grade**: Clean, authoritative visual language appropriate for regulatory compliance software
- **Brand-aligned**: Uses RRLMS green palette (`#2d8b5f`, `#1f6f4a`) from existing design system
- **Performance-focused**: Lightweight, CSS-based animations with no external dependencies
- **Accessible**: Respects motion preferences and provides clear status updates

## Features

### Visual Elements

1. **Logomark**: Custom SVG shield with lifecycle circular flow
   - Shield symbolizes security and compliance
   - Rotating circle represents continuous lifecycle management
   - Checkmark indicates verification and approval workflows

2. **Typography Hierarchy**:
   - Bold RRLMS acronym (primary focus)
   - Full system name (secondary context)
   - Value proposition tagline: "Governance • Precision • Compliance"

3. **Progress Feedback**:
   - Animated progress bar with smooth gradient
   - Contextual status messages that update as loading progresses
   - Accelerating animation for snappier perceived performance

4. **Subtle Branding**:
   - Footer callout: "Medicaid & Exchange Reporting Excellence"
   - Reinforces domain expertise

## Technical Implementation

### Component API

```typescript
interface SplashProps {
  duration?: number;      // Default: 2800ms
  onComplete?: () => void; // Callback when splash finishes
}
```

### Usage

Already integrated in `src/app/App.tsx`:

```typescript
import Splash from './components/Splash';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      {showSplash && <Splash onComplete={() => setShowSplash(false)} />}
      <RouterProvider router={router} />
    </>
  );
}
```

### Timing & Animations

- **Total duration**: ~2.8 seconds (configurable)
- **Progress stages**: 
  - 0-30%: "Initializing compliance engine..."
  - 30-60%: "Loading regulatory frameworks..."
  - 60-90%: "Preparing workflow engine..."
  - 90-100%: "Ready"
- **Fade out**: 700ms smooth opacity transition
- **Staggered entrance**: Elements fade in sequentially for professional feel

### Z-Index

Uses `z-[9999]` to ensure splash appears above all other content during initial load.

## Customization Options

### Adjust Duration

```typescript
<Splash duration={3500} />  // Longer for slower connections
<Splash duration={2000} />  // Faster for development
```

### Modify Colors

Colors are defined inline to match the email designer green palette. To adjust:

1. Update SVG gradient stops in `Splash.tsx`
2. Modify text color: `style={{ color: '#2d8b5f' }}`
3. Adjust progress bar gradient: `from-emerald-600 via-emerald-500 to-emerald-600`

### Disable (Development)

Comment out in `App.tsx` for rapid iteration:

```typescript
// {showSplash && <Splash onComplete={() => setShowSplash(false)} />}
```

## Maintenance Notes

### Alignment with AGENTS.md

- ✅ Keeps component small and focused (single responsibility)
- ✅ No business logic buried in UI (pure presentation)
- ✅ Uses existing design tokens where possible
- ✅ Self-contained with explicit props interface
- ✅ No external animation libraries (minimizes dependencies)

### Future Enhancements (if needed)

- [ ] Add prefers-reduced-motion media query support
- [ ] Integrate with actual app initialization events (vs fixed timer)
- [ ] Dark mode variant (matches system preference)
- [ ] Configurable logo/brand assets via props
- [ ] Analytics tracking for load time monitoring

## File Location

```
src/app/components/Splash.tsx
```

Follows component organization pattern established in the project structure.
