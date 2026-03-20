# RRLMS Loading States Documentation

Breadcrumbs: src > app > components > LOADING README

## Purpose

Describe the LOADING README contract and maintenance guidance for this repository area.


## Overview

Professional loading components for RRLMS that provide clear feedback during backend API calls and data fetching operations. All components follow the RRLMS design system and are optimized for enterprise regulatory reporting workflows.

## Components

### 1. LoadingSpinner

Reusable inline spinner for buttons, cards, and small sections.

**Location**: `src/app/components/ui/LoadingSpinner.tsx`

**Usage**:
```tsx
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

// Basic usage
<LoadingSpinner />

// With size variants
<LoadingSpinner size="sm" />   // Small (buttons, inline)
<LoadingSpinner size="md" />   // Medium (default)
<LoadingSpinner size="lg" />   // Large (cards)
<LoadingSpinner size="xl" />   // Extra large (full sections)

// With color variants
<LoadingSpinner variant="primary" />  // Emerald green (default)
<LoadingSpinner variant="white" />    // White (dark backgrounds)
<LoadingSpinner variant="gray" />     // Gray (subtle)

// With label
<LoadingSpinner label="Loading data..." />

// Centered in container
<LoadingSpinner centered />
```

### 2. LoadingScreen

Full-page or section loading screen with spinner and message.

**Location**: `src/app/components/ui/LoadingScreen.tsx`

**Usage**:
```tsx
import { LoadingScreen } from '../components/ui/LoadingScreen';

// Basic usage
<LoadingScreen />

// With custom message
<LoadingScreen message="Loading submission details..." />

// With minimum height
<LoadingScreen message="Loading..." minHeight="400px" />

// As overlay (for modals/dialogs)
<LoadingScreen message="Processing..." overlay />
```

**Integrated in**:
- [Dashboard.tsx](../pages/Dashboard.tsx) - Initial dashboard data load
- [SubmissionDetail.tsx](../pages/SubmissionDetail.tsx) - Submission detail load
- [AdminConfig.tsx](../pages/AdminConfig.tsx) - Admin configuration load
- [Reports.tsx](../pages/Reports.tsx) - Report data load
- [EmailTemplates.tsx](../pages/EmailTemplates.tsx) - Template list load

### 3. Skeleton Components

Placeholder loaders that match the structure of actual content for smooth perceived performance.

**Location**: `src/app/components/ui/Skeleton.tsx`

#### Base Skeleton

```tsx
import { Skeleton } from '../components/ui/Skeleton';

<Skeleton className="h-4 w-32" />
<Skeleton className="h-8 w-full" />
```

#### TableSkeleton

Matches RRLMS table structure with configurable rows and columns.

```tsx
import { TableSkeleton } from '../components/ui/Skeleton';

// Basic usage
<TableSkeleton />

// With custom dimensions
<TableSkeleton rows={8} columns={8} />
<TableSkeleton rows={6} columns={7} />
```

**Integrated in**:
- [SubmissionQueue.tsx](../pages/SubmissionQueue.tsx) - Submission list table
- [ReportCatalog.tsx](../pages/ReportCatalog.tsx) - Report catalog table

#### CardSkeleton

For dashboard metric cards.

```tsx
import { CardSkeleton } from '../components/ui/Skeleton';

<CardSkeleton />
```

**Integrated in**:
- [Dashboard.tsx](../pages/Dashboard.tsx) - Dashboard metrics

#### ListSkeleton

For approval items, tasks, and list views.

```tsx
import { ListSkeleton } from '../components/ui/Skeleton';

// Basic usage
<ListSkeleton />

// With custom item count
<ListSkeleton items={5} />
```

#### FormSkeleton

For form loading states.

```tsx
import { FormSkeleton } from '../components/ui/Skeleton';

// Basic usage
<FormSkeleton />

// With custom field count
<FormSkeleton fields={6} />
```

## Integration Patterns

### Standard Page Loading Pattern

```tsx
export function MyPage() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setIsLoading(true);
    fetchData()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <LoadingScreen message="Loading..." minHeight="400px" />;
  }

  if (error) {
    return <ErrorDisplay message={error} />;
  }

  return <ActualContent data={data} />;
}
```

### Table Loading Pattern

```tsx
<table className="w-full">
  <thead>
    {/* Table headers */}
  </thead>
  <tbody className="divide-y divide-gray-200">
    {isLoading ? (
      <tr>
        <td colSpan={8} className="px-6 py-2">
          <TableSkeleton rows={8} columns={8} />
        </td>
      </tr>
    ) : data.length === 0 ? (
      <tr>
        <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
          No data found.
        </td>
      </tr>
    ) : (
      data.map((item) => (
        <tr key={item.id}>{/* Actual table row */}</tr>
      ))
    )}
  </tbody>
</table>
```

### Card Grid Loading Pattern (Dashboard)

```tsx
{isLoading ? (
  <div className="grid gap-4 md:grid-cols-5">
    {Array.from({ length: 5 }).map((_, i) => (
      <CardSkeleton key={i} />
    ))}
  </div>
) : (
  <div className="grid gap-4 md:grid-cols-5">
    {metrics.map((metric) => (
      <MetricCard key={metric.id} data={metric} />
    ))}
  </div>
)}
```

### Button Loading State

```tsx
<button 
  disabled={isSaving}
  className="flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-white"
>
  {isSaving && <LoadingSpinner size="sm" variant="white" />}
  {isSaving ? 'Saving...' : 'Save'}
</button>
```

## Design Specifications

### Colors
- **Primary loading color**: Emerald green (`#16a34a`, `emerald-600`)
- Matches RRLMS brand color from email designer (`#2d8b5f`)
- Skeleton background: `bg-accent` (light gray from theme)

### Animation
- **Spinner**: 1s linear infinite rotation
- **Skeleton pulse**: Built-in Tailwind `animate-pulse` (1.5s ease-in-out)
- **Fade transitions**: 300-700ms for smooth state changes

### Timing Guidelines
- **Instant (<100ms)**: No loading indicator needed
- **Fast (100ms-1s)**: Use LoadingSpinner inline or in button
- **Moderate (1-3s)**: Use Skeleton loaders for better perceived performance
- **Slow (>3s)**: Use LoadingScreen with progress message

## Best Practices

### Do's ✅
- Use skeleton loaders for content that has predictable structure (tables, cards, lists)
- Show loading state immediately when user action triggers data fetch
- Provide contextual messages ("Loading submission details..." not just "Loading...")
- Match skeleton structure to actual content dimensions
- Use appropriate sizes (don't show full-page spinner for inline content)

### Don'ts ❌
- Don't show loading state for cached/instant operations
- Don't use multiple different loading patterns on same page
- Don't block entire UI unless absolutely necessary
- Don't forget to handle error states after loading
- Don't use animations that don't respect `prefers-reduced-motion`

## Accessibility

All loading components include:
- `role="status"` attributes where appropriate
- `aria-label` for screen readers
- Semantic HTML structure
- No motion for users with `prefers-reduced-motion` (future enhancement)

## Future Enhancements

- [ ] Add `prefers-reduced-motion` support
- [ ] Integrate with actual API request tracking (show progress %)
- [ ] Add timeout warnings for long-running requests
- [ ] Create storybook documentation
- [ ] Add loading analytics (track slow endpoints)

## Maintenance Notes

### Alignment with AGENTS.md
- ✅ Components are small, focused, and reusable
- ✅ No business logic in loading UI
- ✅ Uses existing design tokens
- ✅ Clear prop interfaces with TypeScript
- ✅ Minimal external dependencies

### Performance
- All components are lightweight (<1KB each)
- No external animation libraries
- CSS-based animations for optimal performance
- Tree-shakeable exports

## File Locations Summary

```
src/app/components/ui/
├── LoadingSpinner.tsx    # Inline spinner component
├── LoadingScreen.tsx     # Full-page loading screen
└── Skeleton.tsx          # Base skeleton + specialized loaders
```

## Related Documentation
- [SPLASH_README.md](./SPLASH_README.md) - Initial app splash screen
- [AGENTS.md](../../../AGENTS.md) - Engineering standards
- [theme.css](../../styles/theme.css) - Design system colors
