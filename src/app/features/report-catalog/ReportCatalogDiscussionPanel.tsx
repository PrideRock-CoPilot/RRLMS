/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog discussion panel
 * Purpose: Render the shared report discussion thread shown below the report catalog form.
 * Public contract: Exports the discussion panel component used by the report catalog form page.
 */
import type { FormEventHandler } from "react";
import { MessageSquare, Send } from "lucide-react";

import type { Comment } from "./reportCatalogFormModels";
import { getReportCatalogFormTabName } from "./reportCatalogFormTabs";

type ReportCatalogDiscussionPanelProps = {
  comments: Comment[];
  newComment: string;
  onNewCommentChange: (value: string) => void;
  onAddComment: FormEventHandler<HTMLFormElement>;
};

export function ReportCatalogDiscussionPanel({
  comments,
  newComment,
  onNewCommentChange,
  onAddComment,
}: ReportCatalogDiscussionPanelProps) {
  return (
    <div className="mt-8 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50">
      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-bold text-gray-800">
            <MessageSquare className="h-5 w-5 text-[var(--primary)]" />
            Report Discussion
            <span className="text-sm font-normal text-gray-600">
              ({comments.length} {comments.length === 1 ? "comment" : "comments"}{" "}
              total)
            </span>
          </h3>
        </div>

        <form onSubmit={onAddComment} className="mb-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={newComment}
              onChange={(event) => onNewCommentChange(event.target.value)}
              placeholder="Add a discussion comment for this report..."
              className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-[var(--primary)] px-6 py-3 text-white shadow-sm hover:bg-[color:var(--brand-header-start)]"
            >
              <Send className="h-4 w-4" />
              Post
            </button>
          </div>
        </form>

        <div className="max-h-96 space-y-3 overflow-y-auto">
          {comments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-white py-8 text-center">
              <MessageSquare className="mx-auto mb-2 h-12 w-12 text-gray-300" />
              <p className="text-sm text-gray-600">No discussion comments yet</p>
              <p className="mt-1 text-xs text-gray-500">
                Start the conversation about this report
              </p>
            </div>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-r-lg border-l-4 border-[var(--ring)] bg-white px-4 py-3 shadow-sm"
              >
                <div className="mb-2 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white">
                    {comment.author.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-800">
                        {comment.author}
                      </span>
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                        {comment.author_role}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(comment.created_at).toLocaleString()}
                    </span>
                  </div>
                  {comment.tab_context ? (
                    <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
                      {getReportCatalogFormTabName(comment.tab_context)}
                    </span>
                  ) : null}
                </div>
                <p className="text-sm leading-relaxed text-gray-700">
                  {comment.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
