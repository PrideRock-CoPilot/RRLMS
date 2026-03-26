/**
 * Breadcrumbs: src > app > pages > NotFound
 * Purpose: Render the missing-route page without spreading 404 view logic across the router tree.
 * Public contract: Exports the shared not-found page component.
 */
import { ArrowLeft, Home, Search } from "lucide-react";
import { Link } from "react-router";

import { BrandLockup } from "../components/BrandLockup";
import { BRAND_CSS_VARS, SUPPORT_SURFACE_BACKGROUND } from "../lib/brand";

export function NotFound() {
  return (
    <div
      style={{ ...BRAND_CSS_VARS, backgroundImage: SUPPORT_SURFACE_BACKGROUND }}
      className="flex min-h-screen items-center justify-center p-6"
    >
      <div className="w-full max-w-2xl">
        <div className="overflow-hidden rounded-lg bg-white shadow-lg">
          <div className="bg-gradient-to-r from-[color:var(--brand-header-start)] to-[color:var(--brand-header-end)] px-8 py-6">
            <div className="flex items-center gap-4">
              <Search className="h-12 w-12 text-white" strokeWidth={2} />
              <div>
                <div className="text-sm font-medium uppercase tracking-wide text-white/90">
                  Error 404
                </div>
                <h1 className="mt-1 text-3xl font-bold text-white">Page Not Found</h1>
              </div>
            </div>
          </div>

          <div className="px-8 py-6">
            <p className="mb-6 text-lg text-gray-700">
              The page you&apos;re looking for doesn&apos;t exist or has been moved.
            </p>

            <div className="mb-6 rounded border-l-4 border-blue-500 bg-blue-50 px-4 py-4">
              <p className="text-sm text-blue-800">
                <strong>Common reasons:</strong>
              </p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-blue-700">
                <li>The URL may have been mistyped</li>
                <li>The page may have been moved or deleted</li>
                <li>You may not have permission to access this resource</li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/"
                className="flex items-center gap-2 rounded-md bg-[color:var(--brand-primary)] px-5 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-[color:var(--brand-primary-dark)]"
              >
                <Home className="h-4 w-4" />
                Go to Dashboard
              </Link>

              <button
                onClick={() => window.history.back()}
                className="flex items-center gap-2 rounded-md bg-gray-200 px-5 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-300"
              >
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </button>
            </div>

            <div className="mt-8 border-t border-gray-200 pt-6">
              <p className="text-sm text-gray-600">
                <strong>Need help navigating RRLMS?</strong> Return to the dashboard to access
                all available features and pages.
              </p>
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
