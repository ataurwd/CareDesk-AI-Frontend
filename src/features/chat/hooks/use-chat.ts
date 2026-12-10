"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/lib/api-client";
import { useStoredValue } from "@/lib/browser-store";

import { getHistory, streamChat } from "../api";
import type { ChatText } from "../i18n";
import type { ChatMessage } from "../types";

const SESSION_KEY = "caredesk-session";

let counter = 0;
const nextId = () => `m${Date.now().toString(36)}${(counter++).toString(36)}`;

/** Chat state + streaming. The session id lives in sessionStorage so a reload keeps the chat. */
export function useChat(text: ChatText) {
  const [sessionId, setSessionId] = useStoredValue("session", SESSION_KEY);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [toolLabel, setToolLabel] = useState<string | null>(null);
  const restoredFor = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const textRef = useRef(text);

  useEffect(() => {
    textRef.current = text;
  }, [text]);

  // Restore an existing conversation once per session id (e.g. after a page reload).
  useEffect(() => {
    if (!sessionId || restoredFor.current === sessionId) return;
    restoredFor.current = sessionId;
    getHistory(sessionId)
      .then((history) =>
        setMessages((current) =>
          current.length > 0
            ? current
            : history.messages.map((m) => ({ id: nextId(), role: m.role, text: m.content })),
        ),
      )
      .catch((error) => {
        if (error instanceof ApiError && error.status === 404) setSessionId(null);
      });
  }, [sessionId, setSessionId]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (input: string) => {
      const message = input.trim();
      if (!message || streaming) return;

      const assistantId = nextId();
      const update = (fn: (m: ChatMessage) => ChatMessage) =>
        setMessages((all) => all.map((m) => (m.id === assistantId ? fn(m) : m)));

      setMessages((all) => [
        ...all,
        { id: nextId(), role: "user", text: message },
        { id: assistantId, role: "assistant", text: "", pending: true },
      ]);
      setStreaming(true);
      setToolLabel(null);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamChat(
          message,
          sessionId,
          (event) => {
            switch (event.event) {
              case "start":
                restoredFor.current = event.data.session_id; // don't re-fetch our own chat
                setSessionId(event.data.session_id);
                break;
              case "tool_status":
                setToolLabel(event.data.label);
                break;
              case "appointment":
                update((m) => ({ ...m, appointments: [...(m.appointments ?? []), event.data] }));
                break;
              case "emergency":
                update((m) => ({ ...m, emergency: true }));
                break;
              case "token":
                setToolLabel(null);
                update((m) => ({ ...m, pending: false, text: m.text + event.data.text }));
                break;
              case "done":
                update((m) => ({ ...m, pending: false, text: event.data.text }));
                break;
              case "error":
                update((m) => ({ ...m, pending: false, error: true, text: textRef.current.errorGeneric }));
                break;
            }
          },
          controller.signal,
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        const t = textRef.current;
        const status = error instanceof ApiError ? error.status : 0;
        const text = status === 429 ? t.errorRateLimit : status === 503 ? t.errorUnavailable : t.errorGeneric;
        update((m) => ({ ...m, pending: false, error: true, text }));
      } finally {
        setStreaming(false);
        setToolLabel(null);
        update((m) => (m.pending ? { ...m, pending: false } : m));
      }
    },
    [sessionId, setSessionId, streaming],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    restoredFor.current = null;
    setSessionId(null);
    setMessages([]);
    setStreaming(false);
    setToolLabel(null);
  }, [setSessionId]);

  return { messages, streaming, toolLabel, send, reset };
}
