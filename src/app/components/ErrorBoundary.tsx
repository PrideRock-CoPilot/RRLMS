/**
 * Breadcrumbs: src > app > components > ErrorBoundary
 * Purpose: Render the ErrorBoundary UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { Component, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  /**
   * Fallback component to render when error occurs
   */
  fallback?: (error: Error, errorInfo: string) => ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: string | null;
}

/**
 * React Error Boundary component for catching and displaying errors
 * in the RRLMS application.
 * 
 * Usage:
 * ```tsx
 * <ErrorBoundary>
 *   <YourComponent />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error to console in development
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    this.setState({
      errorInfo: errorInfo.componentStack || 'No stack trace available',
    });

    // In production, you might want to send this to an error tracking service
    // e.g., Sentry, DataDog, etc.
    if (import.meta.env.PROD) {
      // TODO: Send to error tracking service
      // logErrorToService(error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(
          this.state.error,
          this.state.errorInfo || 'No additional info'
        );
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-[color:var(--brand-surface)] flex items-center justify-center p-6">
          <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg
                  className="h-12 w-12 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Unexpected Application Error
                </h1>
                <p className="text-gray-600 mb-4">
                  Something went wrong while processing your request. Our team has been notified.
                </p>

                <div role="alert" className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <h2 className="text-sm font-semibold text-red-900 mb-2">Error Details</h2>
                  <p className="text-sm text-red-800 font-mono">
                    {this.state.error.message}
                  </p>
                </div>

                {import.meta.env.DEV && this.state.errorInfo && (
                  <details className="mb-4">
                    <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
                      Stack Trace (Development Only)
                    </summary>
                    <pre className="mt-2 text-xs bg-gray-100 p-3 rounded overflow-auto max-h-64 text-gray-800">
                      {this.state.errorInfo}
                    </pre>
                  </details>
                )}

                <div className="flex gap-3" role="group" aria-label="Error recovery actions">
                  <button
                    onClick={this.handleReset}
                    className="px-4 py-2 bg-[color:var(--brand-primary)] text-white rounded-md hover:bg-[color:var(--brand-primary-dark)] font-medium transition-colors"
                    aria-label="Try again — reset the current view"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => window.location.href = '/'}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium transition-colors"
                    aria-label="Return to dashboard — navigate to the home page"
                  >
                    Return to Dashboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
