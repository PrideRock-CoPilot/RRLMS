/**
 * Breadcrumbs: src > app > components > ui > LoadingSpinner
 * Purpose: Render the LoadingSpinner UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
interface LoadingSpinnerProps {
  /**
   * Size of the spinner
   * @default "md"
   */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /**
   * Color variant
   * @default "primary"
   */
  variant?: 'primary' | 'white' | 'gray';
  /**
   * Optional label text
   */
  label?: string;
  /**
   * Center in container
   * @default false
   */
  centered?: boolean;
}

const sizeClasses = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-12 w-12 border-3',
  xl: 'h-16 w-16 border-4',
};

const variantClasses = {
  primary: 'border-emerald-600 border-t-transparent',
  white: 'border-white border-t-transparent',
  gray: 'border-gray-400 border-t-transparent',
};

/**
 * Reusable loading spinner component for inline loading states
 */
export function LoadingSpinner({
  size = 'md',
  variant = 'primary',
  label,
  centered = false,
}: LoadingSpinnerProps) {
  const spinner = (
    <div
      className={`${sizeClasses[size]} ${variantClasses[variant]} rounded-full animate-spin`}
      role="status"
      aria-label={label || 'Loading'}
    />
  );

  if (label) {
    return (
      <div className={`flex items-center gap-3 ${centered ? 'justify-center' : ''}`}>
        {spinner}
        <span className="text-sm text-gray-600">{label}</span>
      </div>
    );
  }

  if (centered) {
    return <div className="flex justify-center">{spinner}</div>;
  }

  return spinner;
}
