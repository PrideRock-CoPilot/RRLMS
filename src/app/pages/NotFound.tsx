/**
 * Breadcrumbs: src > app > pages > NotFound
 * Purpose: Orchestrate the NotFound page without burying domain logic in JSX.
 * Public contract: Exports the route-level page component for this feature.
 */
import { Link } from "react-router";
import { Home, Search, ArrowLeft } from "lucide-react";

export function NotFound() {
  return (
    <div className="min-h-screen bg-[#e8f5f0] flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        {/* Main 404 Card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-6">
            <div className="flex items-center gap-4">
              <Search className="h-12 w-12 text-white" strokeWidth={2} />
              <div>
                <div className="text-white/90 text-sm font-medium uppercase tracking-wide">
                  Error 404
                </div>
                <h1 className="text-3xl font-bold text-white mt-1">
                  Page Not Found
                </h1>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="px-8 py-6">
            <p className="text-gray-700 text-lg mb-6">
              The page you're looking for doesn't exist or has been moved.
            </p>

            <div className="bg-blue-50 border-l-4 border-blue-500 px-4 py-4 mb-6 rounded">
              <p className="text-sm text-blue-800">
                <strong>Common reasons:</strong>
              </p>
              <ul className="text-sm text-blue-700 mt-2 space-y-1 list-disc list-inside">
                <li>The URL may have been mistyped</li>
                <li>The page may have been moved or deleted</li>
                <li>You may not have permission to access this resource</li>
              </ul>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3">
              <Link
                to="/"
                className="flex items-center gap-2 px-5 py-2.5 bg-[#2d8b5f] text-white rounded-md hover:bg-[#1f6f4a] font-medium transition-colors shadow-sm"
              >
                <Home className="h-4 w-4" />
                Go to Dashboard
              </Link>
              
              <button
                onClick={() => window.history.back()}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </button>
            </div>

            {/* Help text */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                <strong>Need help navigating RRLMS?</strong> Return to the dashboard to access
                all available features and pages.
              </p>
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
