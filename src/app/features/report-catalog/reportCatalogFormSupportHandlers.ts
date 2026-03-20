/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form support handlers
 * Purpose: Compose SQL, storage, note, and comment handlers for the report catalog editor.
 * Public contract: Exports the support-handler builder used by the report catalog form page hook.
 */
import type {
  Dispatch,
  FormEvent,
  SetStateAction,
} from "react";

import { openExternalUrl } from "../../lib/download";
import type {
  Comment,
  Note,
  SQLQuery,
  StorageLink,
} from "./reportCatalogFormModels";
import {
  activateSqlQuery,
  createComment,
  createNote,
  createSqlQuery,
  createStorageLink,
  removeNote,
  removeStorageLink,
  togglePinnedNote,
  updateStorageLink,
} from "./reportCatalogFormSupportActions";

type SupportHandlerArgs = {
  activeTab: string;
  currentUser: string;
  currentUserRole: string;
  newComment: string;
  newNote: string;
  newSQLChangeDesc: string;
  newSQLQuery: string;
  newSQLVersion: string;
  setComments: Dispatch<SetStateAction<Comment[]>>;
  setErrorMessage: Dispatch<SetStateAction<string>>;
  setNewComment: Dispatch<SetStateAction<string>>;
  setNewNote: Dispatch<SetStateAction<string>>;
  setNewSQLChangeDesc: Dispatch<SetStateAction<string>>;
  setNewSQLQuery: Dispatch<SetStateAction<string>>;
  setNewSQLVersion: Dispatch<SetStateAction<string>>;
  setNotes: Dispatch<SetStateAction<Note[]>>;
  setSqlQueries: Dispatch<SetStateAction<SQLQuery[]>>;
  setStorageLinks: Dispatch<SetStateAction<StorageLink[]>>;
};

export function buildReportCatalogSupportHandlers({
  activeTab,
  currentUser,
  currentUserRole,
  newComment,
  newNote,
  newSQLChangeDesc,
  newSQLQuery,
  newSQLVersion,
  setComments,
  setErrorMessage,
  setNewComment,
  setNewNote,
  setNewSQLChangeDesc,
  setNewSQLQuery,
  setNewSQLVersion,
  setNotes,
  setSqlQueries,
  setStorageLinks,
}: SupportHandlerArgs) {
  return {
    handleAddSQLQuery() {
      if (!newSQLQuery.trim() || !newSQLVersion.trim()) {
        alert("Please enter both query text and version");
        return;
      }
      const nextQuery = createSqlQuery(
        newSQLQuery,
        newSQLVersion,
        newSQLChangeDesc,
        currentUser,
      );
      setSqlQueries((current) => [
        nextQuery,
        ...current.map((query) => ({ ...query, is_active: false })),
      ]);
      setNewSQLQuery("");
      setNewSQLVersion("");
      setNewSQLChangeDesc("");
    },
    handleActivateSQLQuery(id: string) {
      setSqlQueries((current) => activateSqlQuery(current, id));
    },
    handleAddStorageLink() {
      setStorageLinks((current) => [...current, createStorageLink()]);
    },
    handleUpdateStorageLink(
      index: number,
      field: keyof StorageLink,
      value: string,
    ) {
      setStorageLinks((current) => updateStorageLink(current, index, field, value));
    },
    handleRemoveStorageLink(index: number) {
      setStorageLinks((current) => removeStorageLink(current, index));
    },
    handleOpenStorageLink(linkUrl: string) {
      try {
        openExternalUrl(linkUrl);
        setErrorMessage("");
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to open storage link.",
        );
      }
    },
    handleAddNote(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      if (!newNote.trim()) {
        return;
      }
      setNotes((current) => [...current, createNote(newNote, currentUser)]);
      setNewNote("");
    },
    handleTogglePinNote(noteId: string) {
      setNotes((current) => togglePinnedNote(current, noteId));
    },
    handleDeleteNote(noteId: string) {
      setNotes((current) => removeNote(current, noteId));
    },
    handleAddComment(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      if (!newComment.trim()) {
        return;
      }
      setComments((current) => [
        ...current,
        createComment(newComment, currentUser, currentUserRole, activeTab),
      ]);
      setNewComment("");
    },
  };
}
