"use client";

import { Siren } from "lucide-react";
import { useState } from "react";

import { EmptyState, ErrorNote, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/form";
import { useAdmin } from "@/features/admin/auth";
import { INTENT_LABELS, LANG_LABELS, PageHeader } from "@/features/admin/components/ui";
import type { Conversation, ConversationSummary } from "@/features/admin/types";
import { RichText } from "@/features/chat/components/rich-text";
import { useResource } from "@/hooks/use-resource";
import { cn } from "@/lib/utils";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function Transcript({ sessionId }: { sessionId: string }) {
  const { request } = useAdmin();
  const chat = useResource(`conversation:${sessionId}`, () =>
    request<Conversation>("GET", `/api/admin/conversations/${encodeURIComponent(sessionId)}`),
  );
  if (chat.error) return <ErrorNote>Could not load this conversation.</ErrorNote>;
  if (!chat.data) return <Skeleton className="h-96 rounded-xl" />;

  return (
    <ol className="space-y-4">
      {chat.data.messages.map((m, i) => (
        <li key={i} className={cn("flex flex-col gap-1", m.role === "user" ? "items-end" : "items-start")}>
          <div
            className={cn(
              "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-6",
              m.role === "user"
                ? "rounded-br-md bg-primary text-primary-foreground"
                : "rounded-bl-md border border-border bg-background",
            )}
          >
            {m.role === "user" ? <p className="whitespace-pre-wrap">{m.content}</p> : <RichText text={m.content} />}
          </div>
          <p className="text-[11px] text-muted-foreground">
            {when(m.ts)}
            {m.role === "user" && m.intent && ` · ${INTENT_LABELS[m.intent] ?? m.intent}`}
            {m.role === "user" && m.lang && ` · ${LANG_LABELS[m.lang] ?? m.lang}`}
          </p>
        </li>
      ))}
    </ol>
  );
}

export default function ConversationsView() {
  const { request } = useAdmin();
  const [intent, setIntent] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const list = useResource(`conversations:${intent}`, () =>
    request<ConversationSummary[]>("GET", "/api/admin/conversations", { query: { intent, limit: 100 } }),
  );

  return (
    <>
      <PageHeader
        title="Conversations"
        description="Chat transcripts are kept for 30 days."
        actions={
          <>
            <label htmlFor="f-intent" className="sr-only">
              Filter by intent
            </label>
            <Select id="f-intent" value={intent} onChange={(e) => setIntent(e.target.value)} className="w-56">
              <option value="">All conversations</option>
              {Object.entries(INTENT_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  Contains: {label}
                </option>
              ))}
            </Select>
          </>
        }
      />

      {list.error ? <ErrorNote className="mb-4">Could not load conversations.</ErrorNote> : null}

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="space-y-2">
          {!list.data ? (
            <Skeleton className="h-96 rounded-xl" />
          ) : list.data.length === 0 ? (
            <EmptyState title="No conversations yet" />
          ) : (
            list.data.map((c) => (
              <button
                key={c.session_id}
                type="button"
                onClick={() => setSelected(c.session_id)}
                aria-pressed={selected === c.session_id}
                className={cn(
                  "w-full rounded-xl border p-4 text-left transition-colors",
                  selected === c.session_id
                    ? "border-primary bg-primary-soft"
                    : "border-border bg-surface hover:border-primary/30",
                )}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{when(c.updated_at)}</span>
                  <span className="flex items-center gap-2">
                    {c.had_emergency && <Siren className="size-3.5 text-danger" aria-label="Emergency" />}
                    {c.turns} patient {c.turns === 1 ? "message" : "messages"}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm font-medium text-foreground">{c.last_message ?? "—"}</p>
                {c.last_intent && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {INTENT_LABELS[c.last_intent] ?? c.last_intent}
                    {c.lang && ` · ${LANG_LABELS[c.lang] ?? c.lang}`}
                  </p>
                )}
              </button>
            ))
          )}
        </div>

        <div className="min-h-96 rounded-xl border border-border bg-surface p-5 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto">
          {selected ? (
            <Transcript key={selected} sessionId={selected} />
          ) : (
            <p className="py-24 text-center text-sm text-muted-foreground">Select a conversation to read it.</p>
          )}
        </div>
      </div>
    </>
  );
}
