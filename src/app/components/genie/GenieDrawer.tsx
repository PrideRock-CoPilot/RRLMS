/**
 * Breadcrumbs: src > app > components > genie > GenieDrawer
 * Purpose: Render the GenieDrawer UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { useEffect, useRef, useState } from "react";
import { Loader2, MessageSquare, Send, Sparkles } from "lucide-react";

import {
  createGenieMessage,
  fetchGenieConversations,
  fetchGenieMessages,
  fetchGenieShellState,
  startGenieConversation,
  type GenieConversationRecord,
  type GenieMessageRecord,
  type GenieShellState,
} from "../../lib/genieApi";
import {
  formatTimestamp,
  getErrorMessage,
  MessageExchange,
} from "./geniePresentation";
import { GenieDrawerHeader } from "./GenieDrawerHeader";
import { cn } from "../ui/utils";

// Section: module implementation

type GenieDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
};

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

  function handleConversationKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); void handleSendMessage();
    }
  }

  function handleStartFreshConversation() { setActiveConversationId(null); setMessages([]); setErrorMessage(""); }

  if (!isOpen) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      <aside
        id="genie-panel"
        data-testid="genie-panel"
        aria-label="Genie panel"
        className="pointer-events-auto absolute inset-x-4 bottom-4 top-20 flex flex-col overflow-hidden rounded-[28px] border border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] shadow-[0_24px_60px_rgba(15,43,105,0.2)] sm:left-auto sm:right-6 sm:w-[32rem] xl:right-8 xl:top-24 xl:bottom-6 dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg-deep)] dark:shadow-[0_24px_60px_rgba(5,10,30,0.45)]"
      >
        <GenieDrawerHeader
          shellState={shellState}
          onClose={onClose}
          onRefresh={() => setRefreshToken((currentValue) => currentValue + 1)}
          onStartFreshConversation={handleStartFreshConversation}
        />

        <div className="flex min-h-0 flex-1 flex-col px-5 py-4">
          {isLoadingShell ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="flex items-center gap-3 rounded-2xl border border-[color:var(--brand-border)] bg-white px-4 py-3 text-sm text-gray-600 shadow-sm dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--primary)]" />
                Loading Genie configuration...
              </div>
            </div>
          ) : !shellState?.enabled ? (
            <div className="space-y-4">
              <div className="rounded-3xl border border-dashed border-[color:var(--brand-border)] bg-white px-5 py-6 shadow-sm dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[color:var(--brand-surface)] text-[var(--primary)]">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div className="space-y-2">
                    <div className="text-base font-semibold text-gray-900 dark:text-[color:var(--dark-text)]">Genie is not configured yet</div>
                    <div className="text-sm leading-6 text-gray-600 dark:text-[color:var(--dark-text-secondary)]">
                      {shellState?.statusMessage || "Add a Genie space resource to the Databricks app and wire the injected space ID into the backend environment."}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4 rounded-2xl border border-[color:var(--brand-border)] bg-white px-4 py-3 shadow-sm dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-[color:var(--dark-text-muted)]">Authorization</div>
                    <div className="mt-1 text-sm text-gray-700 dark:text-[color:var(--dark-text-secondary)]">
                      {shellState.authorizationMode === "user"
                        ? "Uses your forwarded Databricks user context when available."
                        : "Uses the Databricks app service principal for Genie requests."}
                    </div>
                  </div>
                  <div className="rounded-full bg-[color:var(--brand-surface)] px-3 py-1 text-xs font-semibold text-[color:var(--brand-primary-dark)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]">
                    {shellState.authorizationMode === "user" ? "User auth" : "App auth"}
                  </div>
                </div>
              </div>

              {conversations.length > 0 ? (
                <div className="mb-4 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-[color:var(--dark-text-muted)]">Recent chats</div>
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
                            ? "border-[color:var(--brand-border)] bg-[color:var(--brand-surface)] text-[color:var(--brand-ink)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)]"
                            : "border-[color:var(--brand-border)] bg-white text-gray-700 hover:bg-[color:var(--brand-page-alt)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)] dark:hover:bg-[color:var(--dark-hover)]",
                        )}
                      >
                        <div className="truncate font-medium">{conversation.title || "Untitled conversation"}</div>
                        <div className="mt-1 text-xs text-gray-500 dark:text-[color:var(--dark-text-muted)]">{formatTimestamp(conversation.createdAt)}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {errorMessage ? (
                <div role="alert" className="mb-4 rounded-2xl border border-[#f0d0d0] bg-[#fff8f8] px-4 py-3 text-sm text-[#8c3131] shadow-sm dark:border-[#5a2b2b] dark:bg-[#2a1616] dark:text-[#ffb7b7]">
                  {errorMessage}
                </div>
              ) : null}

              <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                {isLoadingMessages ? (
                  <div className="flex h-full items-center justify-center">
                    <div className="flex items-center gap-3 rounded-2xl border border-[color:var(--brand-border)] bg-white px-4 py-3 text-sm text-gray-600 shadow-sm dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]">
                      <Loader2 className="h-4 w-4 animate-spin text-[var(--primary)]" />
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
                    <div className="w-full rounded-[28px] border border-dashed border-[color:var(--brand-border)] bg-white px-6 py-7 text-center shadow-sm dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-[color:var(--brand-surface)] text-[var(--primary)]">
                        <Sparkles className="h-6 w-6" />
                      </div>
                      <div className="mt-4 text-lg font-semibold text-gray-900 dark:text-[color:var(--dark-text)]">Start a new Genie conversation</div>
                      <div className="mt-2 text-sm leading-6 text-gray-600 dark:text-[color:var(--dark-text-secondary)]">
                        Ask about workload, approvals, deadlines, or any dataset curated in the configured Genie space.
                      </div>
                    </div>
                    <div ref={messageEndRef} />
                  </div>
                )}
              </div>

              <div className="mt-4 rounded-[26px] border border-[color:var(--brand-border)] bg-white p-3 shadow-sm dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]">
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleConversationKeyDown}
                  rows={3}
                  aria-label="Ask Genie a question"
                  placeholder="Ask Genie a question about the configured space..."
                  className="w-full resize-none border-0 bg-transparent px-2 py-2 text-sm leading-6 text-gray-800 outline-none placeholder:text-gray-400 dark:text-[color:var(--dark-text)] dark:placeholder:text-[color:var(--dark-text-muted)]"
                />
                <div className="flex items-center justify-between gap-3 border-t border-[color:var(--brand-border)] px-2 pt-3 dark:border-[color:var(--dark-border)]">
                  <div className="text-xs text-gray-500 dark:text-[color:var(--dark-text-muted)]">Enter to send. Shift+Enter for a new line.</div>
                  <button
                    type="button"
                    onClick={() => void handleSendMessage()}
                    disabled={isSending || draft.trim().length === 0}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[color:var(--brand-primary-dark)] to-[color:var(--brand-primary)] px-4 py-2 text-sm font-medium text-white shadow-sm transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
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
