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
    <div className="space-y-3 rounded-2xl border border-[#dbeee3] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
        <span className="rounded-full bg-[#edf7f2] px-2.5 py-1 font-medium text-[#1a4d3a]">
          {preview.previewRowCount} row{preview.previewRowCount === 1 ? "" : "s"} shown
        </span>
        {preview.rowCount !== null ? <span>{preview.rowCount} total rows</span> : null}
        {preview.isTruncated ? <span>Preview is truncated</span> : null}
        {preview.statementState ? <span>{preview.statementState}</span> : null}
      </div>

      {preview.columns.length > 0 && preview.rows.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-[#e4f0ea]">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="bg-[#f4faf7] text-xs uppercase tracking-[0.08em] text-gray-500">
              <tr>
                {preview.columns.map((column) => (
                  <th key={column} className="border-b border-[#e4f0ea] px-3 py-2 font-semibold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.rows.map((row, rowIndex) => (
                <tr key={`${rowIndex}-${row.join("|")}`} className="odd:bg-white even:bg-[#fcfefd]">
                  {row.map((cell, cellIndex) => (
                    <td key={`${rowIndex}-${cellIndex}`} className="border-b border-[#eef5f1] px-3 py-2 align-top text-gray-700">
                      {cell ?? "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#d5e8dd] bg-[#f7fbf9] px-3 py-4 text-sm text-gray-600">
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
        <div className="max-w-[85%] rounded-[20px] rounded-tr-md bg-gradient-to-br from-[#1a4d3a] to-[#2d6b4f] px-4 py-3 text-sm text-white shadow-[0_12px_28px_rgba(26,77,58,0.18)]">
          <div className="whitespace-pre-wrap">{message.content}</div>
          {message.createdAt ? (
            <div className="mt-2 text-[11px] text-white/70">{formatTimestamp(message.createdAt)}</div>
          ) : null}
        </div>
      </div>

      <div className="flex justify-start">
        <div className="max-w-[92%] space-y-3 rounded-[22px] rounded-tl-md border border-[#d7ebe1] bg-[#f7fbf9] px-4 py-3 text-sm text-[#163b2e] shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#2d6b4f]">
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
                  <div className="space-y-3 rounded-2xl border border-[#dbeee3] bg-[#fcfefd] p-4">
                    <div className="space-y-1">
                      {attachment.query.title ? <div className="text-sm font-semibold text-[#163b2e]">{attachment.query.title}</div> : null}
                      {attachment.query.description ? <div className="text-sm text-gray-600">{attachment.query.description}</div> : null}
                    </div>
                    {attachment.query.sql ? (
                      <div className="overflow-x-auto rounded-xl bg-[#10251d] p-3 text-xs text-[#dcf5e8]">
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
