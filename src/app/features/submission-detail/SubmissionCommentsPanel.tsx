/**
 * Breadcrumbs: src > app > features > submission-detail > submission comments panel
 * Purpose: Render the shared submission comments panel used across detail tabs.
 * Public contract: Exports the comments panel component for the submission detail feature.
 */
import type { FormEvent } from "react";
import { MessageSquare, Send, User } from "lucide-react";

import type { SubmissionComment } from "../../lib/rrlmsModels";
import { EmptyPanelState, SectionPanel } from "./submissionDetailUi";

type SubmissionCommentsPanelProps = {
  comments: SubmissionComment[];
  newComment: string;
  onNewCommentChange: (value: string) => void;
  onAddComment: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function SubmissionCommentsPanel({
  comments,
  newComment,
  onNewCommentChange,
  onAddComment,
}: SubmissionCommentsPanelProps) {
  return (
    <div className="xl:sticky xl:top-32">
      <SectionPanel
        title="Comments"
        icon={<MessageSquare className="h-5 w-5 text-[var(--primary)]" />}
        description={`Shared submission thread available from every detail tab (${comments.length} ${comments.length === 1 ? "comment" : "comments"}).`}
      >
        <form onSubmit={(event) => void onAddComment(event)} className="mb-5 space-y-3">
          <label htmlFor="submission-comment-input" className="block text-sm font-medium text-gray-700">
            Add Comment
          </label>
          <textarea
            id="submission-comment-input"
            value={newComment}
            onChange={(event) => onNewCommentChange(event.target.value)}
            placeholder="Add a comment for this submission..."
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <button
            type="submit"
            className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-header-start)]"
          >
            <Send className="h-4 w-4" />
            Post Comment
          </button>
        </form>

        {comments.length === 0 ? (
          <EmptyPanelState message="No comments have been recorded for this submission yet." />
        ) : (
          <div className="max-h-[32rem] space-y-3 overflow-y-auto pr-1">
            {comments.map((comment) => (
              <div key={comment.id} className="rounded-lg border-l-4 border-[var(--ring)] bg-gray-50 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-semibold text-gray-800">{comment.author}</span>
                  <span className="text-xs text-gray-500">/ {comment.author_role}</span>
                </div>
                <p className="mb-1 text-sm text-gray-700">{comment.content}</p>
                <p className="text-xs text-gray-500">{comment.created_at}</p>
              </div>
            ))}
          </div>
        )}
      </SectionPanel>
    </div>
  );
}
