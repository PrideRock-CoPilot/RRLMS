import { useEffect, useRef, useState } from "react";
import {
  Loader2,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";

import { ApiRequestError } from "../../lib/api";
import {
  createGenieMessage,
  fetchGenieConversations,
  fetchGenieMessages,
  fetchGenieShellState,
  startGenieConversation,
  type GenieConversationRecord,
  type GenieMessageRecord,
  type GenieQueryResultPreview,
  type GenieShellState,
} from "../../lib/genieApi";
import { cn } from "../ui/utils";


type GenieDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
};


function getErrorMessage(error: unknown) {
  if (error instanceof ApiRequestError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Genie is unavailable right now.";
}


function formatTimestamp(value: string | null) {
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


function MessageExchange({ message }: { message: GenieMessageRecord }) {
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
                      {attachment.query.title ? (
                        <div className="text-sm font-semibold text-[#163b2e]">{attachment.query.title}</div>
                      ) : null}
                      {attachment.query.description ? (
                        <div className="text-sm text-gray-600">{attachment.query.description}</div>
                      ) : null}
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


export function GenieDrawer({ isOpen, onClose }: GenieDrawerProps) {
  const [shellState, setShellState] = useState<GenieShellState | null>(null);
  const [conversations, setConversations] = useState<GenieConversationRecord[]>([]);
  const [messages, setMessages] = useState<GenieMessageRecord[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [isLoadingShell, setIsLoadingShell] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshToken, setRefreshToken] = useState(0);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleWindowKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleWindowKeyDown);
    return () => {
      window.removeEventListener("keydown", handleWindowKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;

    async function loadShell() {
      setIsLoadingShell(true);
      setErrorMessage("");

      try {
        const nextShellState = await fetchGenieShellState();
        if (cancelled) {
          return;
        }

        setShellState(nextShellState);

        if (nextShellState.enabled) {
          const recent = await fetchGenieConversations();
          if (cancelled) {
            return;
          }
          setConversations(recent.items);
        } else {
          setConversations([]);
          setMessages([]);
          setActiveConversationId(null);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingShell(false);
        }
      }
    }

    void loadShell();

    return () => {
      cancelled = true;
    };
  }, [isOpen, refreshToken]);

  useEffect(() => {
    if (!isOpen || !activeConversationId || !shellState?.enabled) {
      return;
    }

    let cancelled = false;

    async function loadMessages() {
      setIsLoadingMessages(true);
      setErrorMessage("");

      try {
        const payload = await fetchGenieMessages(activeConversationId);
        if (!cancelled) {
          setMessages(payload.messages);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingMessages(false);
        }
      }
    }

    void loadMessages();

    return () => {
      cancelled = true;
    };
  }, [activeConversationId, isOpen, shellState?.enabled]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [isOpen, messages, isLoadingMessages, isSending]);

  async function refreshShell() {
    setRefreshToken((currentValue) => currentValue + 1);
  }

  async function handleSendMessage() {
    const content = draft.trim();
    if (!content || isSending || !shellState?.enabled) {
      return;
    }

    setIsSending(true);
    setErrorMessage("");
    setDraft("");

    try {
      const payload = activeConversationId
        ? await createGenieMessage(activeConversationId, content)
        : await startGenieConversation(content);

      const nextConversationId = payload.message.conversationId || payload.conversation.id;
      const nextTitle = payload.conversation.title || payload.message.content;

      setActiveConversationId(nextConversationId);
      setMessages((currentMessages) =>
        activeConversationId ? [...currentMessages, payload.message] : [payload.message],
      );
      setConversations((currentConversations) => {
        const remaining = currentConversations.filter((conversation) => conversation.id !== nextConversationId);
        return [
          {
            id: nextConversationId,
            title: nextTitle,
            createdAt: payload.conversation.createdAt || payload.message.createdAt,
          },
          ...remaining,
        ];
      });
    } catch (error) {
      setDraft(content);
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  }

  function handleStartFreshConversation() {
    setActiveConversationId(null);
    setMessages([]);
    setErrorMessage("");
  }

  function handleConversationKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSendMessage();
    }
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      <aside
        data-testid="genie-panel"
        aria-label="Genie panel"
        className="pointer-events-auto absolute inset-x-4 bottom-4 top-20 flex flex-col overflow-hidden rounded-[28px] border border-[#cfe3d8] bg-[#f4faf7] shadow-[0_24px_60px_rgba(15,32,25,0.2)] sm:left-auto sm:right-6 sm:w-[32rem] xl:right-8 xl:top-24 xl:bottom-6 dark:border-[#244035] dark:bg-[#101a16] dark:shadow-[0_24px_60px_rgba(5,10,8,0.45)]"
      >
        <div className="border-b border-[#dceee5] bg-white px-5 py-4 dark:border-[#244035] dark:bg-[#13201b]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[#1a4d3a]">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1a4d3a] to-[#2d6b4f] text-white shadow-sm dark:from-[#23503e] dark:to-[#356851]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-base font-semibold text-gray-900 dark:text-[#f4faf7]">
                    {shellState?.spaceTitle || "Genie"}
                  </div>
                  <div className="truncate text-xs text-gray-500 dark:text-[#9ab8ab]">
                    {shellState?.enabled
                      ? shellState.spaceDescription || "Natural language analytics for RRLMS"
                      : "Databricks Genie assistant"}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleStartFreshConversation}
                className="inline-flex items-center gap-2 rounded-xl border border-[#d5e8dd] bg-[#f7fbf9] px-3 py-2 text-sm font-medium text-[#1a4d3a] transition-colors hover:bg-[#edf7f2] dark:border-[#274338] dark:bg-[#16231e] dark:text-[#e5f2ec] dark:hover:bg-[#1c2d26]"
              >
                <Plus className="h-4 w-4" />
                New chat
              </button>
              <button
                type="button"
                onClick={() => void refreshShell()}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5e8dd] bg-[#f7fbf9] text-[#1a4d3a] transition-colors hover:bg-[#edf7f2] dark:border-[#274338] dark:bg-[#16231e] dark:text-[#e5f2ec] dark:hover:bg-[#1c2d26]"
                title="Refresh Genie"
                aria-label="Refresh Genie"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5e8dd] bg-[#f7fbf9] text-[#1a4d3a] transition-colors hover:bg-[#edf7f2] dark:border-[#274338] dark:bg-[#16231e] dark:text-[#e5f2ec] dark:hover:bg-[#1c2d26]"
                title="Close Genie"
                aria-label="Close Genie"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-5 py-4">
          {isLoadingShell ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="flex items-center gap-3 rounded-2xl border border-[#d5e8dd] bg-white px-4 py-3 text-sm text-gray-600 shadow-sm dark:border-[#274338] dark:bg-[#13201b] dark:text-[#cfe2d8]">
                <Loader2 className="h-4 w-4 animate-spin text-[#2d8b5f]" />
                Loading Genie configuration...
              </div>
            </div>
          ) : !shellState?.enabled ? (
            <div className="space-y-4">
              <div className="rounded-3xl border border-dashed border-[#c7ded1] bg-white px-5 py-6 shadow-sm dark:border-[#315245] dark:bg-[#13201b]">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf7f2] text-[#2d8b5f]">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div className="space-y-2">
                    <div className="text-base font-semibold text-gray-900 dark:text-[#f4faf7]">Genie is not configured yet</div>
                    <div className="text-sm leading-6 text-gray-600 dark:text-[#cfe2d8]">
                      {shellState?.statusMessage || "Add a Genie space resource to the Databricks app and wire the injected space ID into the backend environment."}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4 rounded-2xl border border-[#d7ebe1] bg-white px-4 py-3 shadow-sm dark:border-[#274338] dark:bg-[#13201b]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-[#9ab8ab]">Authorization</div>
                    <div className="mt-1 text-sm text-gray-700 dark:text-[#d4e7de]">
                      {shellState.authorizationMode === "user"
                        ? "Uses your forwarded Databricks user context when available."
                        : "Uses the Databricks app service principal for Genie requests."}
                    </div>
                  </div>
                  <div className="rounded-full bg-[#edf7f2] px-3 py-1 text-xs font-semibold text-[#1a4d3a] dark:bg-[#1d362d] dark:text-[#d8eee5]">
                    {shellState.authorizationMode === "user" ? "User auth" : "App auth"}
                  </div>
                </div>
              </div>

              {conversations.length > 0 ? (
                <div className="mb-4 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-[#9ab8ab]">Recent chats</div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {conversations.map((conversation) => (
                      <button
                        key={conversation.id}
                        type="button"
                        onClick={() => {
                          setActiveConversationId(conversation.id);
                          setErrorMessage("");
                        }}
                        className={cn(
                          "min-w-[12rem] rounded-2xl border px-3 py-3 text-left text-sm shadow-sm transition-colors",
                          activeConversationId === conversation.id
                            ? "border-[#9fcbb7] bg-[#e8f4ee] text-[#163b2e] dark:border-[#36604e] dark:bg-[#183126] dark:text-[#e8f4ee]"
                            : "border-[#d7ebe1] bg-white text-gray-700 hover:bg-[#f7fbf9] dark:border-[#274338] dark:bg-[#13201b] dark:text-[#cfe2d8] dark:hover:bg-[#16231e]",
                        )}
                      >
                        <div className="truncate font-medium">{conversation.title || "Untitled conversation"}</div>
                        <div className="mt-1 text-xs text-gray-500 dark:text-[#92afa1]">{formatTimestamp(conversation.createdAt)}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {errorMessage ? (
                <div className="mb-4 rounded-2xl border border-[#f0d0d0] bg-[#fff8f8] px-4 py-3 text-sm text-[#8c3131] shadow-sm dark:border-[#5a2b2b] dark:bg-[#2a1616] dark:text-[#ffb7b7]">
                  {errorMessage}
                </div>
              ) : null}

              <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                {isLoadingMessages ? (
                  <div className="flex h-full items-center justify-center">
                    <div className="flex items-center gap-3 rounded-2xl border border-[#d5e8dd] bg-white px-4 py-3 text-sm text-gray-600 shadow-sm dark:border-[#274338] dark:bg-[#13201b] dark:text-[#cfe2d8]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#2d8b5f]" />
                      Loading conversation...
                    </div>
                  </div>
                ) : messages.length > 0 ? (
                  <div className="space-y-5">
                    {messages.map((message) => (
                      <MessageExchange key={message.id} message={message} />
                    ))}
                    <div ref={messageEndRef} />
                  </div>
                ) : (
                  <div className="flex h-full items-center">
                    <div className="w-full rounded-[28px] border border-dashed border-[#c9dfd3] bg-white px-6 py-7 text-center shadow-sm dark:border-[#315245] dark:bg-[#13201b]">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-[#edf7f2] text-[#2d8b5f]">
                        <Sparkles className="h-6 w-6" />
                      </div>
                      <div className="mt-4 text-lg font-semibold text-gray-900 dark:text-[#f4faf7]">Start a new Genie conversation</div>
                      <div className="mt-2 text-sm leading-6 text-gray-600 dark:text-[#cfe2d8]">
                        Ask about workload, approvals, deadlines, or any dataset curated in the configured Genie space.
                      </div>
                    </div>
                    <div ref={messageEndRef} />
                  </div>
                )}
              </div>

              <div className="mt-4 rounded-[26px] border border-[#d7ebe1] bg-white p-3 shadow-sm dark:border-[#274338] dark:bg-[#13201b]">
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleConversationKeyDown}
                  rows={3}
                  placeholder="Ask Genie a question about the configured space..."
                  className="w-full resize-none border-0 bg-transparent px-2 py-2 text-sm leading-6 text-gray-800 outline-none placeholder:text-gray-400 dark:text-[#eff8f4] dark:placeholder:text-[#7d978b]"
                />
                <div className="flex items-center justify-between gap-3 border-t border-[#edf4f0] px-2 pt-3 dark:border-[#23382f]">
                  <div className="text-xs text-gray-500 dark:text-[#92afa1]">Enter to send. Shift+Enter for a new line.</div>
                  <button
                    type="button"
                    onClick={() => void handleSendMessage()}
                    disabled={isSending || draft.trim().length === 0}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#1a4d3a] to-[#2d6b4f] px-4 py-2 text-sm font-medium text-white shadow-sm transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Send
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
