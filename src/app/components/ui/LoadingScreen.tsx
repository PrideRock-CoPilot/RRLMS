/**
 * Breadcrumbs: src > app > components > ui > LoadingScreen
 * Purpose: Render the LoadingScreen UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { LoadingSpinner } from './LoadingSpinner';

interface LoadingScreenProps {
  /**
   * Message to display
   * @default "Loading..."
   */
  message?: string;
  /**
   * Show as overlay (absolute positioning)
   * @default false
   */
  overlay?: boolean;
  /**
   * Minimum height for the loading container
   */
  minHeight?: string;
}

/**
 * Full-page or section loading screen with spinner and message
 */
export function LoadingScreen({
  message = 'Loading...',
  overlay = false,
  minHeight,
}: LoadingScreenProps) {
  const containerClasses = overlay
    ? 'absolute inset-0 z-40 bg-white/80 backdrop-blur-sm'
    : 'w-full bg-gray-50';

  return (
    <div
      className={`${containerClasses} flex items-center justify-center`}
      style={minHeight ? { minHeight } : undefined}
    >
      <div className="text-center space-y-4 p-8">
        <LoadingSpinner size="lg" variant="primary" />
        <p className="text-gray-600 font-medium">{message}</p>
      </div>
    </div>
  );
}
