/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog sql tab
 * Purpose: Render SQL version authoring and activation history for report definitions.
 * Public contract: Exports the SQL tab used by the report catalog editor route.
 */
import { CheckSquare, Database, GitCommit } from 'lucide-react';

import type { SQLQuery } from './reportCatalogFormModels';

type ReportCatalogSqlTabProps = {
  sqlQueries: SQLQuery[];
  newSQLVersion: string;
  newSQLChangeDesc: string;
  newSQLQuery: string;
  onNewSQLVersionChange: (value: string) => void;
  onNewSQLChangeDescChange: (value: string) => void;
  onNewSQLQueryChange: (value: string) => void;
  onAddSQLQuery: () => void;
  onActivateSQLQuery: (id: string) => void;
};

export function ReportCatalogSqlTab({
  sqlQueries,
  newSQLVersion,
  newSQLChangeDesc,
  newSQLQuery,
  onNewSQLVersionChange,
  onNewSQLChangeDescChange,
  onNewSQLQueryChange,
  onAddSQLQuery,
  onActivateSQLQuery,
}: ReportCatalogSqlTabProps) {
  return (
    <div className="space-y-6">
      {/* Section: query editor */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <Database className="mt-0.5 h-5 w-5 text-blue-600" />
          <div>
            <h4 className="text-sm font-semibold text-blue-900">SQL Query Change Control</h4>
            <p className="mt-1 text-xs text-blue-700">
              All SQL changes are versioned and tracked. Only one query can be active at a time.
            </p>
          </div>
        </div>

        <h3 className="mb-4 text-lg font-bold text-gray-800">Add New SQL Query Version</h3>
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Version *
            </label>
            <input
              type="text"
              value={newSQLVersion}
              onChange={(event) => onNewSQLVersionChange(event.target.value)}
              placeholder="v2.0.0"
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Change Description
            </label>
            <input
              type="text"
              value={newSQLChangeDesc}
              onChange={(event) => onNewSQLChangeDescChange(event.target.value)}
              placeholder="Describe what changed..."
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div className="col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              SQL Query *
            </label>
            <textarea
              value={newSQLQuery}
              onChange={(event) => onNewSQLQueryChange(event.target.value)}
              rows={12}
              placeholder="SELECT member_id, enrollment_date, plan_type, status
FROM enrollment
WHERE period = :period
  AND state = :state
ORDER BY enrollment_date DESC"
              className="w-full rounded-md border border-gray-300 px-4 py-3 font-mono text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
            <p className="mt-2 text-xs text-gray-500">
              Use named parameters: <code className="rounded bg-gray-100 px-1.5 py-0.5">{':period'}</code>,{' '}
              <code className="rounded bg-gray-100 px-1.5 py-0.5">{':state'}</code>,{' '}
              <code className="rounded bg-gray-100 px-1.5 py-0.5">{':payor'}</code>,{' '}
              <code className="rounded bg-gray-100 px-1.5 py-0.5">{':year'}</code>,{' '}
              <code className="rounded bg-gray-100 px-1.5 py-0.5">{':quarter'}</code>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onAddSQLQuery}
          className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-6 py-2.5 text-white hover:bg-[color:var(--brand-header-start)]"
        >
          <GitCommit className="h-4 w-4" />
          Commit New Query Version
        </button>
      </div>

      {/* Section: query history */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-bold text-gray-800">Query Version History</h3>
        {sqlQueries.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-8 text-center">
            <Database className="mx-auto mb-2 h-10 w-10 text-gray-400" />
            <p className="text-sm text-gray-600">No query versions yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sqlQueries.map((query) => (
              <div
                key={query.id}
                className={`rounded-lg border-2 p-4 ${
                  query.is_active ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="rounded bg-purple-100 px-2 py-1 text-sm font-semibold text-purple-800">
                      {query.version}
                    </span>
                    {query.is_active && (
                      <span className="flex items-center gap-1 rounded bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                        <CheckSquare className="h-3 w-3" />
                        Active
                      </span>
                    )}
                    <span className="text-xs text-gray-600">
                      {new Date(query.created_at).toLocaleString()} by {query.created_by}
                    </span>
                  </div>
                  {!query.is_active && (
                    <button
                      type="button"
                      onClick={() => onActivateSQLQuery(query.id)}
                      className="rounded-md bg-[var(--primary)] px-3 py-1.5 text-sm text-white hover:bg-[color:var(--brand-header-start)]"
                    >
                      Set Active
                    </button>
                  )}
                </div>
                {query.change_description && (
                  <p className="mb-3 text-sm text-gray-700">
                    <span className="font-medium">Change:</span> {query.change_description}
                  </p>
                )}
                <pre className="overflow-x-auto rounded-lg bg-gray-800 p-4 text-xs text-green-400">
                  {query.query_text}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
