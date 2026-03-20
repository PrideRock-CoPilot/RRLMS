/**
 * Breadcrumbs: src > app > pages > AuditLog
 * Purpose: Orchestrate the AuditLog page without burying domain logic in JSX.
 * Public contract: Exports the route-level page component for this feature.
 */
import { useEffect, useMemo, useState } from "react";

import { triggerUrlDownload } from "../lib/download";
import {

// Section: module implementation

  buildAuditExportPath,
  fetchAuditLog,
} from "../lib/rrlmsApi";

type AuditEvent = {
  timestamp: string;
  entity: string;
  action: string;
  actor: string;
  reason: string;
  comments: string;
};

type AuditStats = {
  byAction: Array<{ action: string; count: number }>;
  byEntity: Array<{ entity_type: string; count: number }>;
  byUser: Array<{ name: string; count: number }>;
};

function buildAuditStats(events: AuditEvent[]): AuditStats {
  const byAction = new Map<string, number>();
  const byEntity = new Map<string, number>();
  const byUser = new Map<string, number>();

  for (const event of events) {
    byAction.set(event.action, (byAction.get(event.action) ?? 0) + 1);

    const entityType = event.entity.split(":", 1)[0] ?? event.entity;
    byEntity.set(entityType, (byEntity.get(entityType) ?? 0) + 1);

    const actorName = event.actor.split(" (", 1)[0] ?? event.actor;
    byUser.set(actorName, (byUser.get(actorName) ?? 0) + 1);
  }

  const toSortedEntries = (entries: Map<string, number>) =>
    Array.from(entries.entries()).sort(
      (left, right) => right[1] - left[1] || left[0].localeCompare(right[0]),
    );

  return {
    byAction: toSortedEntries(byAction).map(([action, count]) => ({ action, count })),
    byEntity: toSortedEntries(byEntity).map(([entity_type, count]) => ({
      entity_type,
      count,
    })),
    byUser: toSortedEntries(byUser).map(([name, count]) => ({ name, count })),
  };
}

export function AuditLog() {
  const [filterEntityType, setFilterEntityType] = useState("submission_instance");
  const [filterActorId, setFilterActorId] = useState("manager-1");
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  function buildAuditQuery() {
    const query = new URLSearchParams();
    if (filterEntityType) {
      query.set("entity_type", filterEntityType);
    }
    if (filterActorId) {
      query.set("actor_id", filterActorId);
    }
    return query;
  }

  async function loadAuditEvents() {
    try {
      const data = await fetchAuditLog(buildAuditQuery());
      const events = (data as { events?: AuditEvent[] }).events ?? [];
      setAuditEvents(events);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load audit log.",
      );
    }
  }

  useEffect(() => {
    void loadAuditEvents();
  }, []);

  const auditStats = useMemo(() => buildAuditStats(auditEvents), [auditEvents]);

  const totalEvents = useMemo(
    () => auditStats.byAction.reduce((sum, item) => sum + item.count, 0),
    [auditStats.byAction],
  );
  const uniqueEntities = auditStats.byEntity.length;
  const uniqueActors = auditStats.byUser.length;
  const topAction = auditStats.byAction[0];

  async function handleExport(format: "csv" | "xlsx" | "pdf") {
    try {
      await triggerUrlDownload(buildAuditExportPath(format, buildAuditQuery()));
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to download audit export.");
    }
  }

  return (
    <div className="p-6">
      <div className="bg-white/60 px-4 py-3 mb-6 rounded">
        <p className="text-sm text-gray-700">
          Audit results reflect Databricks-managed identity and server-side authorization decisions.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Audit Log</h2>

      <div className="mb-6 grid grid-cols-4 gap-4">
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Total Events</div>
          <div className="mt-1 text-2xl font-bold text-gray-800">{totalEvents}</div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Entity Types</div>
          <div className="mt-1 text-2xl font-bold text-gray-800">{uniqueEntities}</div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Actors</div>
          <div className="mt-1 text-2xl font-bold text-gray-800">{uniqueActors}</div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Top Action</div>
          <div className="mt-1 text-sm font-semibold text-gray-800">
            {topAction ? `${topAction.action} (${topAction.count})` : "No events"}
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-6">
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold text-gray-800">Top Actions</h3>
          <div className="space-y-2 text-sm text-gray-700">
            {auditStats.byAction.slice(0, 5).map((item) => (
              <div key={item.action} className="flex items-center justify-between">
                <span>{item.action}</span>
                <span className="font-semibold">{item.count}</span>
              </div>
            ))}
            {auditStats.byAction.length === 0 && (
              <div className="text-gray-500">No action statistics available.</div>
            )}
          </div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold text-gray-800">Top Entities</h3>
          <div className="space-y-2 text-sm text-gray-700">
            {auditStats.byEntity.slice(0, 5).map((item) => (
              <div key={item.entity_type} className="flex items-center justify-between">
                <span>{item.entity_type}</span>
                <span className="font-semibold">{item.count}</span>
              </div>
            ))}
            {auditStats.byEntity.length === 0 && (
              <div className="text-gray-500">No entity statistics available.</div>
            )}
          </div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold text-gray-800">Top Actors</h3>
          <div className="space-y-2 text-sm text-gray-700">
            {auditStats.byUser.slice(0, 5).map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <span>{item.name}</span>
                <span className="font-semibold">{item.count}</span>
              </div>
            ))}
            {auditStats.byUser.length === 0 && (
              <div className="text-gray-500">No actor statistics available.</div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Filters</h3>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Entity Type</label>
              <select
                value={filterEntityType}
                onChange={(e) => setFilterEntityType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              >
                <option>submission_instance</option>
                <option>task_instance</option>
                <option>artifact_link</option>
                <option>export_job</option>
                <option>report_definition</option>
                <option>operations</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Actor ID</label>
              <input
                type="text"
                value={filterActorId}
                onChange={(e) => setFilterActorId(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>
            <div className="flex gap-2 mt-6">
              <button
                className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm"
                onClick={() => void loadAuditEvents()}
              >
                Search
              </button>
              <button
                className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm"
                onClick={() => handleExport("csv")}
              >
                Export CSV
              </button>
              <button
                className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm"
                onClick={() => handleExport("xlsx")}
              >
                Export XLSX
              </button>
              <button
                className="px-4 py-2 bg-[#2d8b5f] hover:bg-[#3d9b6f] text-white rounded text-sm"
                onClick={() => handleExport("pdf")}
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Audit Events</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Timestamp (UTC)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Entity
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Action
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Actor
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Comments
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {auditEvents.length === 0 ? (
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-500" colSpan={6}>
                    No audit events matched the selected filters.
                  </td>
                </tr>
              ) : (
                auditEvents.map((event) => (
                  <tr key={`${event.timestamp}-${event.entity}-${event.action}`} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700">{event.timestamp}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 font-mono text-xs">
                      {event.entity}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{event.action}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{event.actor}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{event.reason}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{event.comments}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}