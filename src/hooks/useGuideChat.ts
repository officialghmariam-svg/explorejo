import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useApp, type ChatSession } from "@/lib/app-state";
import { itineraryToText } from "@/lib/itinerary-text";
import type { ChatMessage, GuideContext } from "@/lib/ai-types";
import { askGuide } from "@/lib/services/aiService";

export type UiMessage = ChatMessage & { id: string; fallback?: boolean };

let seq = 0;
const nextId = () => `m${Date.now()}-${(seq += 1)}`;
const newSessionId = () => `s${Date.now()}-${Math.floor(Math.random() * 9999)}`;

/**
 * Conversation state + ExploreJO travel context, shared by the assistant page
 * and the floating chat widget. Keeps full history so follow-ups resolve
 * pronouns ("there", "nearby") against earlier turns, and persists each
 * conversation as a session so past chats stay accessible.
 */
export function useGuideChat(greeting: string, options: { persist?: boolean } = {}) {
  const persist = options.persist ?? false;
  const { lang, activeScan, activeItinerary, coords, t, chatSessions, upsertChat, activeChatId, setActiveChatId } =
    useApp();
  const [sessionId, setSessionId] = useState(() => newSessionId());
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  const greet = useCallback(
    (): UiMessage[] => [{ id: nextId(), role: "assistant", content: greeting }],
    [greeting],
  );

  useEffect(() => {
    setMessages((prev) => (prev.length ? prev : greet()));
  }, [greet]);

  /** Start a brand-new conversation, keeping the previous one in history. */
  const newChat = useCallback(() => {
    const id = newSessionId();
    setSessionId(id);
    if (persist) setActiveChatId(id);
    setMessages(greet());
    setError(null);
  }, [greet, persist, setActiveChatId]);

  const reset = newChat;

  const loadSession = useCallback(
    (id: string) => {
      const session = chatSessions.find((c) => c.id === id);
      if (!session) return;
      setSessionId(session.id);
      if (persist) setActiveChatId(session.id);
      setMessages(session.messages.length ? session.messages : greet());
      setError(null);
    },
    [chatSessions, greet, persist, setActiveChatId],
  );

  /* Persist after every exchange so a reload keeps the transcript. */
  useEffect(() => {
    if (!persist) return;
    const firstUser = messages.find((m) => m.role === "user");
    if (!firstUser) return;
    const session: ChatSession = {
      id: sessionId,
      title: firstUser.content.slice(0, 60),
      at: Date.now(),
      lang,
      messages,
    };
    upsertChat(session);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, persist, sessionId]);

  const context = useMemo<GuideContext>(
    () => ({
      lang,
      landmark: activeScan
        ? { id: activeScan.landmarkId, name: activeScan.name, site: activeScan.site }
        : null,
      itinerary: itineraryToText(activeItinerary, lang),
      location: coords,
      interests: activeItinerary?.interests ?? [],
    }),
    [lang, activeScan, activeItinerary, coords],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text) {
        setError(t("emptyMessage"));
        return;
      }
      if (busy.current) return;
      busy.current = true;
      setError(null);

      const prior: ChatMessage[] = messages
        .slice(1)
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));
      const history: ChatMessage[] = [...prior, { role: "user", content: text }];

      setMessages((p) => [...p, { id: nextId(), role: "user", content: text }]);
      setThinking(true);
      try {
        const res = await askGuide(history, context);
        setMessages((p) => [
          ...p,
          { id: nextId(), role: "assistant", content: res.text, fallback: res.source === "fallback" },
        ]);
      } finally {
        setThinking(false);
        busy.current = false;
      }
    },
    [messages, context, t],
  );

  return {
    messages,
    thinking,
    error,
    setError,
    send,
    reset,
    newChat,
    loadSession,
    sessionId,
    activeChatId,
    sessions: chatSessions,
    context,
  };
}
