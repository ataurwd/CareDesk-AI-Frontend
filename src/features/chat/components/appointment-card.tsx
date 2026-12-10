import { CalendarCheck, CalendarClock, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatBdt } from "@/lib/utils";

import type { ChatText } from "../i18n";
import type { AppointmentCardData } from "../types";

function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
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
  const booked = card.status === "booked";

  return (
    <div
      className={
        booked
          ? "rounded-xl border border-success/25 bg-green-50 p-4"
          : "rounded-xl border border-primary/20 bg-primary-soft p-4"
      }
    >
      <p className={`flex items-center gap-2 text-sm font-semibold ${booked ? "text-success" : "text-primary"}`}>
        {booked ? <CheckCircle2 className="size-4" aria-hidden /> : <CalendarClock className="size-4" aria-hidden />}
        {booked ? text.bookedTitle : text.proposedTitle}
      </p>

      <div className="mt-3 flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-primary ring-1 ring-border">
          <CalendarCheck className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-foreground">{a.doctor}</p>
          <p className="text-muted-foreground">{a.specialty}</p>
          <p className="mt-1 font-medium text-foreground">
            {a.weekday}, {a.date} · {formatTime(a.time)}
          </p>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-border/70 pt-3 text-xs">
        <dt className="text-muted-foreground">{text.patient}</dt>
        <dd className="text-right font-medium text-foreground">{a.patient_name}</dd>
        <dt className="text-muted-foreground">{text.room}</dt>
        <dd className="text-right font-medium text-foreground">{a.room}</dd>
        <dt className="text-muted-foreground">{text.fee}</dt>
        <dd className="text-right font-medium text-foreground">{formatBdt(a.fee_bdt)}</dd>
        {a.reference && (
          <>
            <dt className="text-muted-foreground">{text.reference}</dt>
            <dd className="text-right font-mono font-semibold text-foreground">{a.reference}</dd>
          </>
        )}
      </dl>

      {!booked && actionable && (
        <div className="mt-4 flex gap-2">
          <Button size="sm" onClick={() => onAction(text.confirmMessage)}>
            {text.confirm}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => onAction(text.changeMessage)}>
            {text.change}
          </Button>
        </div>
      )}
    </div>
  );
}
