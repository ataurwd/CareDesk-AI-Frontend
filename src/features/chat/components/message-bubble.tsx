import { AlertCircle, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

import type { ChatText } from "../i18n";
import type { ChatMessage } from "../types";
import { AppointmentCard } from "./appointment-card";
import { EmergencyBanner } from "./emergency-banner";
import { RichText } from "./rich-text";

function TypingDots({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-2 text-muted-foreground">
      <span className="flex gap-1" aria-hidden>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
      <span className="text-xs">{label}</span>
    </span>
  );
}

export function MessageBubble({
  message,
  text,
  toolLabel,
  isLast,
  onAction,
}: {
  message: ChatMessage;
  text: ChatText;
  toolLabel: string | null;
  isLast: boolean;
  onAction: (message: string) => void;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-6 text-primary-foreground">
          {message.text}
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Sparkles className="size-3.5" aria-hidden />
      </span>
      <div className="min-w-0 max-w-[88%] space-y-3">
        {message.emergency && <EmergencyBanner text={text} />}
        <div
          className={cn(
            "rounded-2xl rounded-tl-md border px-4 py-2.5 text-sm leading-6",
            message.error ? "border-danger/20 bg-danger-soft text-danger" : "border-border bg-surface text-foreground",
          )}
        >
          {message.pending && !message.text ? (
            <TypingDots label={toolLabel ?? text.thinking} />
          ) : message.error ? (
            <p className="flex items-start gap-2">
              <AlertCircle className="mt-1 size-4 shrink-0" aria-hidden />
              {message.text}
            </p>
          ) : (
            <RichText text={message.text} />
          )}
        </div>
        {message.appointments?.map((card, i) => (
          <AppointmentCard
            key={`${card.status}-${card.appointment.reference ?? card.appointment.date}-${i}`}
            card={card}
            text={text}
            // Only the newest card of the latest message offers buttons.
            actionable={isLast && i === (message.appointments?.length ?? 0) - 1}
            onAction={onAction}
          />
        ))}
      </div>
    </div>
  );
}
