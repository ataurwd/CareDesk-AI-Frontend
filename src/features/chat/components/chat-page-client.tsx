"use client";

import { useSearchParams } from "next/navigation";

import { ChatPanel } from "./chat-panel";

/** Reads ?q= (e.g. from "Ask AI about this doctor") and hands it to the panel. */
export function ChatPageClient() {
  const question = useSearchParams().get("q")?.slice(0, 500) ?? undefined;
  return <ChatPanel variant="page" initialQuestion={question} />;
}
