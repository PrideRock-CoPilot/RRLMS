/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog notes tab
 * Purpose: Render pinned and unpinned report notes without pushing note markup into the route page.
 * Public contract: Exports the notes tab used by the report catalog editor.
 */
import type { FormEventHandler } from 'react';
import { MessageSquare, Pin, Plus, Trash2, User } from 'lucide-react';

import type { Note } from './reportCatalogFormModels';

type ReportCatalogNotesTabProps = {
  notes: Note[];
  newNote: string;
  onNewNoteChange: (value: string) => void;
  onAddNote: FormEventHandler<HTMLFormElement>;
  onTogglePinNote: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
};

export function ReportCatalogNotesTab({
  notes,
  newNote,
  onNewNoteChange,
  onAddNote,
  onTogglePinNote,
  onDeleteNote,
}: ReportCatalogNotesTabProps) {
  const sortedNotes = [...notes].sort((left, right) => {
    return Number(right.is_pinned) - Number(left.is_pinned);
  });

  return (
    <div className="rounded-lg bg-white p-6 shadow-sm">
      {/* Section: note composer */}
      <h2 className="mb-4 text-lg font-bold text-gray-800">General Notes</h2>
      <form onSubmit={onAddNote} className="mb-6">
        <textarea
          value={newNote}
          onChange={(event) => onNewNoteChange(event.target.value)}
          placeholder="Add a note about this report configuration..."
          rows={3}
          className="w-full rounded-md border border-gray-300 px-4 py-3 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        />
        <button
          type="submit"
          className="mt-2 flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
        >
          <Plus className="h-4 w-4" />
          Add Note
        </button>
      </form>

      {/* Section: note list */}
      <div className="space-y-3">
        {sortedNotes.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-8 text-center">
            <MessageSquare className="mx-auto mb-2 h-10 w-10 text-gray-400" />
            <p className="text-sm text-gray-600">No notes yet</p>
          </div>
        ) : (
          sortedNotes.map((note) => (
            <div
              key={note.id}
              className={`rounded border-l-4 p-4 ${
                note.is_pinned
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-gray-300 bg-gray-50'
              }`}
            >
              <div className="mb-2 flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-semibold text-gray-800">{note.author}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(note.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onTogglePinNote(note.id)}
                    className={`${
                      note.is_pinned ? 'text-yellow-600' : 'text-gray-400'
                    } hover:text-yellow-700`}
                    title={note.is_pinned ? 'Unpin' : 'Pin'}
                    aria-label={note.is_pinned ? 'Unpin' : 'Pin'}
                  >
                    <Pin className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    className="text-red-600 hover:text-red-800"
                    title="Delete note"
                    aria-label="Delete note"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-700">{note.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
