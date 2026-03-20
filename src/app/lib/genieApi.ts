/**
 * Breadcrumbs: src > app > lib > genieApi
 * Purpose: Provide the genieApi shared module used across the application.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { apiRequest } from "./api";

export type GenieQueryResultPreview = {
  columns: string[];
  rows: (string | null)[][];
  rowCount: number | null;
  previewRowCount: number;
  isTruncated: boolean;
  statementState: string | null;
};

export type GenieQueryAttachment = {
  title: string | null;
  description: string | null;
  sql: string | null;
  statementId: string | null;
  result: GenieQueryResultPreview | null;
};

export type GenieAttachment = {
  id: string;
  text: string | null;
  query: GenieQueryAttachment | null;
};

export type GenieMessageRecord = {
  id: string;
  conversationId: string;
  spaceId: string;
  content: string;
  status: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  errorMessage: string | null;
  attachments: GenieAttachment[];
};

export type GenieConversationRecord = {
  id: string;
  title: string;
  createdAt: string | null;
};

export type GenieShellState = {
  enabled: boolean;
  spaceId: string | null;
  spaceTitle: string;
  spaceDescription: string;
  authorizationMode: "user" | "app";
  statusMessage: string;
};

export type GenieConversationListResponse = {
  items: GenieConversationRecord[];
  nextPageToken: string | null;
};

export type GenieMessagesResponse = {
  conversationId: string;
  messages: GenieMessageRecord[];
};

export type GenieConversationMutationResponse = {
  conversation: GenieConversationRecord;
  message: GenieMessageRecord;
};

export function fetchGenieShellState() {
  return apiRequest<GenieShellState>("/api/genie");
}

export function fetchGenieConversations(pageSize = 12) {
  return apiRequest<GenieConversationListResponse>(`/api/genie/conversations?page_size=${pageSize}`);
}

export function fetchGenieMessages(conversationId: string) {
  return apiRequest<GenieMessagesResponse>(`/api/genie/conversations/${conversationId}/messages`);
}

export function startGenieConversation(content: string) {
  return apiRequest<GenieConversationMutationResponse>("/api/genie/conversations", {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export function createGenieMessage(conversationId: string, content: string) {
  return apiRequest<GenieConversationMutationResponse>(
    `/api/genie/conversations/${conversationId}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ content }),
    },
  );
}