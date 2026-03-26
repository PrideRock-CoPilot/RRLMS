/**
 * Breadcrumbs: src > app > pages > ErrorPage
 * Purpose: Orchestrate the route-level error page without hiding error-state logic inside route definitions.
 * Public contract: Exports the shared route error screen.
 */
import { ArrowLeft, AlertTriangle, Home, RefreshCw } from "lucide-react";
import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router";

import { BrandLockup } from "../components/BrandLockup";
import { BRAND_CSS_VARS, SUPPORT_SURFACE_BACKGROUND } from "../lib/brand";

export function ErrorPage() {
  const error = useRouteError();
  const navigate = useNavigate();

  let errorTitle = "Unexpected Error";
  let errorMessage = "An unexpected error occurred. Please try again.";
  let errorCode = "500";
  let errorDetails = "";
  let showStackTrace = false;

  if (isRouteErrorResponse(error)) {
    errorCode = error.status.toString();

    switch (error.status) {
      case 404:
        errorTitle = "Page Not Found";
        errorMessage = "The page you're looking for doesn't exist or has been moved.";
        break;
      case 401:
        errorTitle = "Unauthorized";
        errorMessage = "You need to be authenticated to access this page.";
        break;
      case 403:
        errorTitle = "Access Denied";
        errorMessage = "You do not have permission to access this resource.";
        break;
      case 500:
        errorTitle = "Server Error";
        errorMessage = "An internal server error occurred. Our team has been notified.";
        break;
      default:
        errorTitle = `Error ${error.status}`;
        errorMessage = error.statusText || "An error occurred while processing your request.";
    }

    if (error.data?.message) {
      errorDetails = error.data.message;
    }
  } else if (error instanceof Error) {
    errorTitle = error.name || "Application Error";
    errorMessage = "An unexpected error occurred in the application.";
    errorDetails = error.message;
    showStackTrace = import.meta.env.DEV;
  } else if (typeof error === "string") {
    errorDetails = error;
  }

  return (
    <div
      style={{ ...BRAND_CSS_VARS, backgroundImage: SUPPORT_SURFACE_BACKGROUND }}
      className="flex min-h-screen items-center justify-center p-6"
    >
      <div className="w-full max-w-3xl">
        <div className="overflow-hidden rounded-lg bg-white shadow-lg">
          <div className="bg-gradient-to-r from-[color:var(--brand-header-start)] to-[color:var(--brand-header-end)] px-8 py-6">
            <div className="flex items-center gap-4">
              <AlertTriangle className="h-12 w-12 text-white" strokeWidth={2} />
              <div>
                <div className="text-sm font-medium uppercase tracking-wide text-white/90">
                  Error {errorCode}
                </div>
                <h1 className="mt-1 text-3xl font-bold text-white">{errorTitle}</h1>
              </div>
            </div>
          </div>

          <div className="px-8 py-6">
            <p className="mb-6 text-lg text-gray-700">{errorMessage}</p>

            {errorDetails ? (
              <div role="alert" className="mb-6 rounded border-l-4 border-red-500 bg-red-50 px-4 py-4">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 flex-shrink-0 text-red-600" />
                  <div className="ml-3 flex-1">
                    <h3 className="mb-1 text-sm font-semibold text-red-900">Technical Details</h3>
                    <p className="break-words font-mono text-sm text-red-800">{errorDetails}</p>
                  </div>
                </div>
              </div>
            ) : null}

            {showStackTrace && error instanceof Error && error.stack ? (
              <details className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
                <summary className="cursor-pointer select-none text-sm font-semibold text-gray-700 hover:text-gray-900">
                  Stack Trace (Development Mode)
                </summary>
                <pre className="mt-3 max-h-96 overflow-auto rounded bg-gray-900 p-4 font-mono text-xs text-green-400">
                  {error.stack}
                </pre>
              </details>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 rounded-md bg-[color:var(--brand-primary)] px-5 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-[color:var(--brand-primary-dark)]"
              >
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </button>

              <button
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 rounded-md bg-gray-600 px-5 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-gray-700"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Page
              </button>

              <button
                onClick={() => navigate("/")}
                className="flex items-center gap-2 rounded-md bg-gray-200 px-5 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-300"
              >
                <Home className="h-4 w-4" />
                Return to Dashboard
              </button>
            </div>

            <div className="mt-8 border-t border-gray-200 pt-6">
              <p className="text-sm text-gray-600">
                <strong>Need help?</strong> If this problem persists, please contact your system administrator
                or report this issue through the RRLMS support channel.
              </p>
              {import.meta.env.DEV ? (
                <p className="mt-2 text-xs text-gray-500">
                  <strong>Developer tip:</strong> Check the browser console for more details.
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-[color:var(--brand-border)] bg-white/80 px-6 py-4 shadow-sm">
          <BrandLockup
            compact
            productLabel="Internal workspace"
            productName="Regulatory Reporting Lifecycle Management System"
          />
        </div>
      </div>
    </div>
  );
}
