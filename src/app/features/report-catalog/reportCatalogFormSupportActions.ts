/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form support actions
 * Purpose: Centralize SQL, storage, note, and comment collection updates for the report catalog editor.
 * Public contract: Exports pure helpers for report catalog supporting collections.
 */
import type {
  Comment,
  Note,
  SQLQuery,
  StorageLink,
} from "./reportCatalogFormModels";

export function createSqlQuery(
  queryText: string,
  version: string,
  changeDescription: string,
  author: string,
): SQLQuery {
  return {
    id: `SQL-${Date.now()}`,
    query_text: queryText,
    version,
    change_description: changeDescription,
    created_at: new Date().toISOString(),
    created_by: author,
    is_active: true,
  };
}

export function activateSqlQuery(sqlQueries: SQLQuery[], id: string): SQLQuery[] {
  return sqlQueries.map((query) => ({ ...query, is_active: query.id === id }));
}

export function createStorageLink(): StorageLink {
  return {
    id: `LINK-${Date.now()}`,
    link_type: "SHAREPOINT",
    link_url: "",
    link_name: "",
    description: "",
    created_at: new Date().toISOString(),
  };
}

export function updateStorageLink(
  storageLinks: StorageLink[],
  index: number,
  field: keyof StorageLink,
  value: string,
): StorageLink[] {
  const updated = [...storageLinks];
  updated[index] = { ...updated[index], [field]: value };
  return updated;
}

export function removeStorageLink(
  storageLinks: StorageLink[],
  index: number,
): StorageLink[] {
  return storageLinks.filter((_, itemIndex) => itemIndex !== index);
}

export function createNote(content: string, author: string): Note {
  return {
    id: `NOTE-${Date.now()}`,
    content,
    author,
    created_at: new Date().toISOString(),
    is_pinned: false,
  };
}

export function togglePinnedNote(notes: Note[], noteId: string): Note[] {
  return notes.map((note) =>
    note.id === noteId ? { ...note, is_pinned: !note.is_pinned } : note,
  );
}

export function removeNote(notes: Note[], noteId: string): Note[] {
  return notes.filter((note) => note.id !== noteId);
}

export function createComment(
  content: string,
  author: string,
  authorRole: string,
  tabContext: string,
): Comment {
  return {
    id: `CMT-${Date.now()}`,
    content,
    author,
    author_role: authorRole,
    created_at: new Date().toISOString(),
    tab_context: tabContext,
  };
}
