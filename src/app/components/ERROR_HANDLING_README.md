# RRLMS Error Handling Documentation

Breadcrumbs: src > app > components > ERROR HANDLING README

## Purpose

Describe the ERROR HANDLING README contract and maintenance guidance for this repository area.


## Overview

Professional, enterprise-grade error handling system for RRLMS that provides clear user feedback and developer insights when unexpected errors occur.

## Components

### 1. ErrorPage (Route-Level Errors)

**Location**: `src/app/pages/ErrorPage.tsx`

Handles route-level errors using React Router's error boundary mechanism. Automatically catches:
- **404 Not Found** - Missing pages
- **401 Unauthorized** - Authentication required
- **403 Forbidden** - Permission denied
- **500 Server Errors** - Backend failures
- **Network Errors** - API connection issues
- **Unexpected Application Errors**

**Features**:
- ✅ Error code badging (404, 500, etc.)
- ✅ User-friendly error messages
- ✅ Technical details for developers
- ✅ Stack traces in development mode only
- ✅ Action buttons (Go Back, Refresh, Home)
- ✅ Context-aware help text
- ✅ RRLMS branding and design system

**Usage**:
```tsx
// In routes.tsx (already integrated)
{
  path: "/",
  Component: Layout,
  errorElement: <ErrorPage />,
  children: [...]
}
```

### 2. ErrorBoundary (Component-Level Errors)

**Location**: `src/app/components/ErrorBoundary.tsx`

React Error Boundary class component for catching errors in component trees. Use to wrap specific sections that might fail independently.

**Features**:
- ✅ Catches rendering errors in child components
- ✅ Prevents entire app from crashing
- ✅ Logs errors to console (and can send to monitoring service)
- ✅ Customizable fallback UI
- ✅ Reset functionality to retry

**Usage**:
```tsx
import { ErrorBoundary } from '../components/ErrorBoundary';

// Basic usage (default fallback UI)
<ErrorBoundary>
  <SomePotentiallyBuggyComponent />
</ErrorBoundary>

// Custom fallback UI
<ErrorBoundary
  fallback={(error, errorInfo) => (
    <div>
      <h2>Something went wrong</h2>
      <p>{error.message}</p>
    </div>
  )}
>
  <YourComponent />
</ErrorBoundary>
```

### 3. NotFound Page (Enhanced 404)

**Location**: `src/app/pages/NotFound.tsx`

Upgraded 404 page with professional styling matching the new ErrorPage design.

**Features**:
- ✅ Consistent RRLMS design language
- ✅ Helpful suggestions for common issues
- ✅ Navigation options (Dashboard, Go Back)
- ✅ User-friendly messaging

## Error Handling Strategy

### Route-Level (Entire Page)
Use `errorElement` prop in routes:
```tsx
{
  path: "/submissions",
  Component: SubmissionsPage,
  errorElement: <ErrorPage />,
}
```

### Component-Level (Specific Section)
Use `<ErrorBoundary>` wrapper:
```tsx
function MyPage() {
  return (
    <div>
      <Header />
      <ErrorBoundary>
        <CriticalDataSection />
      </ErrorBoundary>
      <Footer />
    </div>
  );
}
```

### Inline (Expected Errors)
Use try-catch with state:
```tsx
const [error, setError] = useState("");

async function loadData() {
  try {
    const data = await fetchData();
    setData(data);
  } catch (err) {
    setError(err.message);
  }
}

if (error) {
  return <div className="text-red-600">{error}</div>;
}
```

## Integration Points

### ✅ Already Integrated

1. **Global route error handling** - All routes wrapped with ErrorPage
2. **Case-sensitive imports fixed** - `skeleton.tsx` imports corrected
3. **Updated NotFound page** - Matches new error page design

### 📋 Recommended Future Integration

```tsx
// In App.tsx - wrap entire app
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <Splash />
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}
```

```tsx
// In critical data components
import { ErrorBoundary } from '../components/ErrorBoundary';

export function SubmissionDetail() {
  return (
    <div>
      <SubmissionHeader />
      
      <ErrorBoundary fallback={(error) => (
        <div className="bg-red-50 p-4 rounded">
          <p>Error loading task list: {error.message}</p>
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      )}>
        <TaskList />
      </ErrorBoundary>
      
      <SubmissionTimeline />
    </div>
  );
}
```

## Error Monitoring & Logging

### Development Mode
- All errors logged to browser console
- Stack traces visible in error UI
- Component stack available in ErrorBoundary

### Production Mode (Future Enhancement)
```tsx
// In ErrorBoundary.tsx
componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
  if (import.meta.env.PROD) {
    // Send to error tracking service
    logErrorToService({
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString(),
    });
  }
}
```

Recommended services:
- **Sentry** - Popular React error tracking
- **DataDog** - Full-stack monitoring
- **Azure Application Insights** - For Databricks-hosted apps
- **LogRocket** - Session replay + error tracking

## Error Page Design Specifications

### Colors
- **Error (Red)**: Gradient from `red-500` to `red-600`
- **Warning (Blue)**: Gradient from `blue-500` to `blue-600` (404)
- **Primary (Green)**: `#2d8b5f` for action buttons
- **Backgrounds**: `#e8f5f0` (RRLMS mint green)

### Layout
- Maximum width: `3xl` (48rem / 768px)
- Centered vertically and horizontally
- Card-based design with shadow
- Gradient header with icon + error code
- Responsive padding and spacing

### Typography
- **Title**: 3xl, bold, white text
- **Message**: lg, gray-700
- **Details**: sm, mono font for technical info
- **Help text**: sm, gray-600

### Icons (Lucide React)
- **Error**: `AlertTriangle`
- **404**: `Search`
- **Actions**: `ArrowLeft`, `RefreshCw`, `Home`

## User Experience Flow

### 1. Error Occurs
```
User action → Error happens → Error caught
```

### 2. Error Displayed
```
Loading state → Error state → Error UI renders
```

### 3. User Recovery Options
```
Try Again | Go Back | Go Home | Contact Support
```

### 4. Developer Debug (Dev Mode)
```
Error details → Stack trace → Console logs
```

## Best Practices

### Do's ✅
- Show user-friendly messages, not raw error objects
- Provide actionable recovery options
- Log errors for monitoring in production
- Use appropriate error boundaries at logical boundaries
- Test error states during development
- Keep error messages concise and helpful

### Don'ts ❌
- Don't expose sensitive data in error messages
- Don't show stack traces in production
- Don't use generic "Something went wrong" without context
- Don't forget to handle loading and error states
- Don't crash the entire app for recoverable errors
- Don't ignore errors in console

## Testing Error States

### Manual Testing
```tsx
// Add to any component to trigger error
function TestErrorButton() {
  const [shouldError, setShouldError] = useState(false);
  
  if (shouldError) {
    throw new Error("Test error triggered");
  }
  
  return (
    <button onClick={() => setShouldError(true)}>
      Trigger Test Error
    </button>
  );
}
```

### Common Error Scenarios
1. **Network failure**: Disconnect network, try API call
2. **404**: Navigate to `/does-not-exist`
3. **Invalid data**: Return malformed JSON from API
4. **Component error**: Throw error in useEffect
5. **Timeout**: Delay API response beyond timeout threshold

## Maintenance Notes

### Alignment with AGENTS.md
- ✅ Error handling separated from business logic
- ✅ Reusable components with clear interfaces
- ✅ Follows RRLMS design system
- ✅ No duplicate error handling patterns
- ✅ Clear documentation and examples

### Performance
- ErrorBoundary adds minimal overhead (<1KB)
- Error pages only loaded when needed (lazy)
- No impact on happy-path performance

### Accessibility
- Semantic HTML structure
- ARIA roles where appropriate
- Keyboard navigation for action buttons
- Screen reader friendly error messages

## File Locations Summary

```
src/app/
├── components/
│   └── ErrorBoundary.tsx       # Component-level error boundary
├── pages/
│   ├── ErrorPage.tsx           # Route-level error page
│   └── NotFound.tsx            # Enhanced 404 page
└── routes.tsx                  # Error handling integration
```

## Related Documentation
- [LOADING_README.md](./LOADING_README.md) - Loading states
- [SPLASH_README.md](./SPLASH_README.md) - Splash screen
- [AGENTS.md](../../../AGENTS.md) - Engineering standards
