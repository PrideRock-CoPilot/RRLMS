/**
 * Breadcrumbs: src > app > components > genie > geniePresentation
 * Purpose: Render shared Genie message presentation helpers for the drawer experience.
 * Public contract: Exports Genie presentation helpers consumed by the tracked GenieDrawer component.
 */

import { Sparkles } from "lucide-react";

import { ApiRequestError } from "../../lib/api";
import type {
  GenieMessageRecord,
  GenieQueryResultPreview,
} from "../../lib/genieApi";

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Genie is unavailable right now.";
}

export function formatTimestamp(value: string | null): string {
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function QueryPreview({ preview }: { preview: GenieQueryResultPreview | null }) {
  if (!preview) {
    return null;
  }

  return (
    <div className="space-y-3 rounded-2xl border border-[color:var(--brand-border)] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
        <span className="rounded-full bg-[color:var(--brand-surface)] px-2.5 py-1 font-medium text-[color:var(--brand-primary-dark)]">
          {preview.previewRowCount} row{preview.previewRowCount === 1 ? "" : "s"} shown
        </span>
        {preview.rowCount !== null ? <span>{preview.rowCount} total rows</span> : null}
        {preview.isTruncated ? <span>Preview is truncated</span> : null}
        {preview.statementState ? <span>{preview.statementState}</span> : null}
      </div>

      {preview.columns.length > 0 && preview.rows.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-[color:var(--brand-border)]">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="bg-[color:var(--brand-page-alt)] text-xs uppercase tracking-[0.08em] text-gray-500">
              <tr>
                {preview.columns.map((column) => (
                  <th key={column} className="border-b border-[color:var(--brand-border)] px-3 py-2 font-semibold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.rows.map((row, rowIndex) => (
                <tr key={`${rowIndex}-${row.join("|")}`} className="odd:bg-white even:bg-[color:var(--brand-page-alt)]">
                  {row.map((cell, cellIndex) => (
                    <td key={`${rowIndex}-${cellIndex}`} className="border-b border-[color:var(--brand-border)] px-3 py-2 align-top text-gray-700">
                      {cell ?? "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] px-3 py-4 text-sm text-gray-600">
          Query metadata is available, but no inline row preview was returned.
        </div>
      )}
    </div>
  );
}

export function MessageExchange({ message }: { message: GenieMessageRecord }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-[20px] rounded-tr-md bg-gradient-to-br from-[color:var(--brand-primary-dark)] to-[color:var(--brand-primary)] px-4 py-3 text-sm text-white shadow-[0_12px_28px_rgba(0,61,165,0.18)]">
          <div className="whitespace-pre-wrap">{message.content}</div>
          {message.createdAt ? (
            <div className="mt-2 text-[11px] text-white/70">{formatTimestamp(message.createdAt)}</div>
          ) : null}
        </div>
      </div>

      <div className="flex justify-start">
        <div className="max-w-[92%] space-y-3 rounded-[22px] rounded-tl-md border border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] px-4 py-3 text-sm text-[color:var(--brand-ink)] shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[color:var(--brand-primary)]">
            <Sparkles className="h-3.5 w-3.5" />
            Genie
          </div>
          {message.errorMessage ? (
            <div className="rounded-xl border border-[#f4d4d4] bg-[#fff7f7] px-3 py-3 text-sm text-[#8c3131]">
              {message.errorMessage}
            </div>
          ) : null}
          {message.attachments.length > 0 ? (
            message.attachments.map((attachment) => (
              <div key={attachment.id || `${message.id}-${attachment.text ?? "query"}`} className="space-y-3">
                {attachment.text ? <div className="whitespace-pre-wrap text-sm leading-6 text-gray-700">{attachment.text}</div> : null}
                {attachment.query ? (
                  <div className="space-y-3 rounded-2xl border border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] p-4">
                    <div className="space-y-1">
                      {attachment.query.title ? <div className="text-sm font-semibold text-[color:var(--brand-ink)]">{attachment.query.title}</div> : null}
                      {attachment.query.description ? <div className="text-sm text-gray-600">{attachment.query.description}</div> : null}
                    </div>
                    {attachment.query.sql ? (
                      <div className="overflow-x-auto rounded-xl bg-[color:var(--dark-bg)] p-3 text-xs text-[color:var(--dark-text-secondary)]">
                        <pre className="whitespace-pre-wrap">{attachment.query.sql}</pre>
                      </div>
                    ) : null}
                    <QueryPreview preview={attachment.query.result} />
                  </div>
                ) : null}
              </div>
            ))
          ) : !message.errorMessage ? (
            <div className="text-sm text-gray-600">Genie did not return any attachments for this message.</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
