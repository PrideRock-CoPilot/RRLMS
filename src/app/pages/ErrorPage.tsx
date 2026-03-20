/**
 * Breadcrumbs: src > app > pages > ErrorPage
 * Purpose: Orchestrate the ErrorPage page without burying domain logic in JSX.
 * Public contract: Exports the route-level page component for this feature.
 */
import { useRouteError, isRouteErrorResponse, useNavigate } from 'react-router';
import { AlertTriangle, Home, RefreshCw, ArrowLeft } from 'lucide-react';

/**
 * Professional error page component for route-level errors in RRLMS.
 * 
 * Handles:
 * - 404 Not Found
 * - 500 Server Errors
 * - Network Errors
 * - Unexpected Errors
 * 
 * Usage in routes.tsx:
 * ```tsx
 * {
 *   path: "/some-route",
 *   Component: SomeComponent,
 *   errorElement: <ErrorPage />,
 * }
 * ```
 */
export function ErrorPage() {
  const error = useRouteError();
  const navigate = useNavigate();

  let errorTitle = 'Unexpected Error';
  let errorMessage = 'An unexpected error occurred. Please try again.';
  let errorCode = '500';
  let errorDetails = '';
  let showStackTrace = false;

  // Handle different error types
  if (isRouteErrorResponse(error)) {
    errorCode = error.status.toString();
    
    switch (error.status) {
      case 404:
        errorTitle = 'Page Not Found';
        errorMessage = "The page you're looking for doesn't exist or has been moved.";
        break;
      case 401:
        errorTitle = 'Unauthorized';
        errorMessage = 'You need to be authenticated to access this page.';
        break;
      case 403:
        errorTitle = 'Access Denied';
        errorMessage = 'You do not have permission to access this resource.';
        break;
      case 500:
        errorTitle = 'Server Error';
        errorMessage = 'An internal server error occurred. Our team has been notified.';
        break;
      default:
        errorTitle = `Error ${error.status}`;
        errorMessage = error.statusText || 'An error occurred while processing your request.';
    }

    if (error.data?.message) {
      errorDetails = error.data.message;
    }
  } else if (error instanceof Error) {
    errorTitle = error.name || 'Application Error';
    errorMessage = 'An unexpected error occurred in the application.';
    errorDetails = error.message;
    showStackTrace = import.meta.env.DEV;
  } else if (typeof error === 'string') {
    errorDetails = error;
  }

  const handleRefresh = () => {
    window.location.reload();
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#e8f5f0] flex items-center justify-center p-6">
      <div className="max-w-3xl w-full">
        {/* Main Error Card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header with error code */}
          <div className="bg-gradient-to-r from-red-500 to-red-600 px-8 py-6">
            <div className="flex items-center gap-4">
              <AlertTriangle className="h-12 w-12 text-white" strokeWidth={2} />
              <div>
                <div className="text-white/90 text-sm font-medium uppercase tracking-wide">
                  Error {errorCode}
                </div>
                <h1 className="text-3xl font-bold text-white mt-1">
                  {errorTitle}
                </h1>
              </div>
            </div>
          </div>

          {/* Error message */}
          <div className="px-8 py-6">
            <p className="text-gray-700 text-lg mb-6">
              {errorMessage}
            </p>

            {/* Error details */}
            {errorDetails && (
              <div className="bg-red-50 border-l-4 border-red-500 px-4 py-4 mb-6 rounded">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  </div>
                  <div className="ml-3 flex-1">
                    <h3 className="text-sm font-semibold text-red-900 mb-1">
                      Technical Details
                    </h3>
                    <p className="text-sm text-red-800 font-mono break-words">
                      {errorDetails}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Stack trace (development only) */}
            {showStackTrace && error instanceof Error && error.stack && (
              <details className="mb-6 bg-gray-50 rounded-lg p-4 border border-gray-200">
                <summary className="cursor-pointer text-sm font-semibold text-gray-700 hover:text-gray-900 select-none">
                  Stack Trace (Development Mode)
                </summary>
                <pre className="mt-3 text-xs bg-gray-900 text-green-400 p-4 rounded overflow-auto max-h-96 font-mono">
                  {error.stack}
                </pre>
              </details>
            )}

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleGoBack}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#2d8b5f] text-white rounded-md hover:bg-[#1f6f4a] font-medium transition-colors shadow-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </button>
              
              <button
                onClick={handleRefresh}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-600 text-white rounded-md hover:bg-gray-700 font-medium transition-colors shadow-sm"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Page
              </button>

              <button
                onClick={handleGoHome}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium transition-colors"
              >
                <Home className="h-4 w-4" />
                Return to Dashboard
              </button>
            </div>

            {/* Help text */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                <strong>Need help?</strong> If this problem persists, please contact your system administrator
                or report this issue through the RRLMS support channel.
              </p>
              {import.meta.env.DEV && (
                <p className="text-xs text-gray-500 mt-2">
                  💡 <strong>Developer tip:</strong> Check the browser console for more details.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* RRLMS branding footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-[#2d8b5f]">RRLMS</span>
            {' '} Regulatory Reporting Lifecycle Management System
          </p>
        </div>
      </div>
    </div>
  );
}
