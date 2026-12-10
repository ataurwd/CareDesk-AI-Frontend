"use client";

import { RotateCcw, SendHorizonal, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useStoredValue } from "@/lib/browser-store";
import { cn } from "@/lib/utils";

import { useChat } from "../hooks/use-chat";
import { chatText, type UiLang } from "../i18n";
import { MessageBubble } from "./message-bubble";

const LANG_KEY = "caredesk-lang";

export function ChatPanel({
  variant = "page",
  initialQuestion,
  onClose,
}: {
  variant?: "page" | "widget";
  initialQuestion?: string;
  onClose?: () => void;
}) {
  const [storedLang, setStoredLang] = useStoredValue("local", LANG_KEY);
  const lang: UiLang = storedLang === "bn" ? "bn" : "en";
  const text = chatText[lang];
  const { messages, streaming, toolLabel, send, reset } = useChat(text);
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const askedInitial = useRef(false);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, toolLabel]);

  // "/chat?q=..." — e.g. "Ask AI about this doctor" — asks once on arrival.
  useEffect(() => {
    if (initialQuestion && !askedInitial.current) {
      askedInitial.current = true;
      void send(initialQuestion);
    }
  }, [initialQuestion, send]);

  const submit = (value: string) => {
    if (!value.trim() || streaming) return;
    void send(value);
    setDraft("");
    inputRef.current?.focus();
  };

  return (
    <section
      aria-label={text.title}
      className={cn(
        "flex min-h-0 flex-col bg-surface",
        variant === "page" ? "h-full rounded-2xl border border-border shadow-(--shadow-soft)" : "h-full",
      )}
    >
      <header className="flex items-center gap-3 border-b border-border px-5 py-4">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Sparkles className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">{text.title}</h2>
          <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            {text.subtitle}
          </p>
        </div>
        <div role="group" aria-label="Language" className="flex rounded-lg border border-border p-0.5 text-xs">
          {(["bn", "en"] as const).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => setStoredLang(code)}
              className={cn(
                "rounded-md px-2 py-1 font-medium transition-colors",
                lang === code ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {code === "bn" ? "বাংলা" : "EN"}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={reset}
          title={text.newChat}
          aria-label={text.newChat}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-4" />
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={text.close}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </header>

      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-busy={streaming}
        className="flex-1 space-y-5 overflow-y-auto px-5 py-5"
      >
        {messages.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{text.welcome}</p>
            <div className="flex flex-wrap gap-2">
              {text.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => submit(suggestion)}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              text={text}
              toolLabel={toolLabel}
              isLast={index === messages.length - 1 && !streaming}
              onAction={submit}
            />
          ))
        )}
      </div>

      <form
        className="border-t border-border p-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit(draft);
        }}
      >
        <div className="flex items-end gap-2 rounded-xl border border-border bg-background p-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
          <label htmlFor={`chat-input-${variant}`} className="sr-only">
            {text.placeholder}
          </label>
          <textarea
            id={`chat-input-${variant}`}
            ref={inputRef}
            rows={1}
            value={draft}
            maxLength={1000}
            placeholder={text.placeholder}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit(draft);
              }
            }}
            className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm leading-6 outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={!draft.trim() || streaming}
            aria-label={text.send}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-40"
          >
            <SendHorizonal className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] leading-4 text-muted-foreground">{text.disclaimer}</p>
      </form>
    </section>
  );
}
