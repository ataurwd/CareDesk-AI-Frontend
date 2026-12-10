import { CalendarCheck, CalendarClock, CalendarX2, CheckCircle2, History } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn, formatBdt } from "@/lib/utils";

import type { ChatText } from "../i18n";
import type { AppointmentCardData, AppointmentCardStatus } from "../types";

function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

type Tone = "primary" | "success" | "danger" | "neutral";

const TONE: Record<Tone, { box: string; title: string }> = {
  primary: { box: "border-primary/20 bg-primary-soft", title: "text-primary" },
  success: { box: "border-success/25 bg-green-50", title: "text-success" },
  danger: { box: "border-danger/25 bg-danger-soft", title: "text-danger" },
  neutral: { box: "border-border bg-surface", title: "text-foreground" },
};

function cardConfig(status: AppointmentCardStatus, text: ChatText) {
  switch (status) {
    case "proposed":
      return { tone: "primary" as Tone, icon: CalendarClock, title: text.proposedTitle,
        actions: [{ label: text.confirm, message: text.confirmMessage }, { label: text.change, message: text.changeMessage }] };
    case "booked":
      return { tone: "success" as Tone, icon: CheckCircle2, title: text.bookedTitle, actions: [] };
    case "found":
      return { tone: "neutral" as Tone, icon: CalendarCheck, title: text.foundTitle, actions: [] };
    case "cancel_proposed":
      return { tone: "danger" as Tone, icon: CalendarX2, title: text.cancelProposedTitle,
        actions: [{ label: text.confirmCancel, message: text.confirmMessage, danger: true }, { label: text.keep, message: text.keepMessage }] };
    case "cancelled":
      return { tone: "neutral" as Tone, icon: CalendarX2, title: text.cancelledTitle, actions: [] };
    case "reschedule_proposed":
      return { tone: "primary" as Tone, icon: History, title: text.rescheduleProposedTitle,
        actions: [{ label: text.confirmReschedule, message: text.confirmMessage }, { label: text.keep, message: text.keepMessage }] };
    case "rescheduled":
      return { tone: "success" as Tone, icon: CheckCircle2, title: text.rescheduledTitle, actions: [] };
  }
}

export function AppointmentCard({
  card,
  text,
  actionable,
  onAction,
}: {
  card: AppointmentCardData;
  text: ChatText;
  actionable: boolean;
  onAction: (message: string) => void;
}) {
  const a = card.appointment;
  const config = cardConfig(card.status, text);
  const tone = TONE[config.tone];
  const Icon = config.icon;
  const struck = card.status === "cancelled";

  return (
    <div className={cn("rounded-xl border p-4", tone.box)}>
      <p className={cn("flex items-center gap-2 text-sm font-semibold", tone.title)}>
        <Icon className="size-4" aria-hidden />
        {config.title}
      </p>

      <div className="mt-3 flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-primary ring-1 ring-border">
          <CalendarCheck className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-foreground">{a.doctor}</p>
          <p className="text-muted-foreground">{a.specialty}</p>
          <p className={cn("mt-1 font-medium text-foreground", struck && "line-through decoration-danger/60")}>
            {a.weekday}, {a.date} · {formatTime(a.time)}
          </p>
          {a.previous && (
            <p className="text-xs text-muted-foreground">
              {text.previous}: <span className="line-through">{a.previous}</span>
            </p>
          )}
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-border/70 pt-3 text-xs">
        <dt className="text-muted-foreground">{text.patient}</dt>
        <dd className="text-right font-medium text-foreground">{a.patient_name}</dd>
        {a.room && (
          <>
            <dt className="text-muted-foreground">{text.room}</dt>
            <dd className="text-right font-medium text-foreground">{a.room}</dd>
          </>
        )}
        {a.fee_bdt > 0 && (
          <>
            <dt className="text-muted-foreground">{text.fee}</dt>
            <dd className="text-right font-medium text-foreground">{formatBdt(a.fee_bdt)}</dd>
          </>
        )}
        {a.reference && (
          <>
            <dt className="text-muted-foreground">{text.reference}</dt>
            <dd className="text-right font-mono font-semibold text-foreground">{a.reference}</dd>
          </>
        )}
      </dl>

      {actionable && config.actions.length > 0 && (
        <div className="mt-4 flex gap-2">
          {config.actions.map((action, i) => (
            <Button
              key={action.label}
              size="sm"
              variant={i === 0 ? ("danger" in action && action.danger ? "danger" : "primary") : "secondary"}
              onClick={() => onAction(action.message)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
