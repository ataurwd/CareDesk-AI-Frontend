import { cn } from "@/lib/utils";

import type { AppointmentStatus, CountItem } from "../types";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** A single headline number — not a chart. */
export function StatTile({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/**
 * Single-series horizontal bars for "how many per category". One hue (no legend needed),
 * values printed as text, full row is the hover target with a native tooltip.
 */
export function BarList({
  items,
  labels = {},
  emptyText = "No data yet",
}: {
  items: CountItem[];
  labels?: Record<string, string>;
  emptyText?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.count));
  const total = items.reduce((sum, i) => sum + i.count, 0);
  if (items.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>;

  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const label = labels[item.key] ?? item.key;
        const share = total ? Math.round((item.count / total) * 100) : 0;
        return (
          <li key={item.key} title={`${label}: ${item.count} (${share}%)`} className="group">
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate text-foreground">{label}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {item.count} <span className="text-xs">· {share}%</span>
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted" aria-hidden>
              <div
                className="h-2 rounded-full bg-primary transition-[width] duration-300 group-hover:bg-primary-hover"
                style={{ width: `${(item.count / max) * 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const STATUS_STYLE: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-warning ring-amber-600/20",
  confirmed: "bg-primary-soft text-primary ring-primary/20",
  completed: "bg-green-50 text-success ring-green-600/20",
  cancelled: "bg-muted text-muted-foreground ring-slate-400/20",
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1",
        STATUS_STYLE[status],
      )}
    >
      {status}
    </span>
  );
}

export function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-border bg-surface p-5", className)}>
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export const tableClass = {
  wrap: "overflow-x-auto rounded-xl border border-border bg-surface",
  table: "w-full min-w-[720px] text-left text-sm",
  th: "border-b border-border bg-background px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground",
  td: "border-b border-border px-4 py-3 align-top",
  row: "transition-colors hover:bg-background/60 [&:last-child>td]:border-b-0",
};

export const INTENT_LABELS: Record<string, string> = {
  clinic_info: "Clinic information",
  appointment: "Appointments",
  medical_advice: "Medical advice (declined)",
  emergency: "Emergency",
  out_of_scope: "Out of scope",
  greeting: "Greeting",
};

export const LANG_LABELS: Record<string, string> = { en: "English", bn: "Bangla", banglish: "Banglish" };
