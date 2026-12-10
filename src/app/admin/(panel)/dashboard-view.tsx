"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ErrorNote, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/form";
import { useAdmin } from "@/features/admin/auth";
import { BarList, INTENT_LABELS, LANG_LABELS, PageHeader, Panel, StatTile } from "@/features/admin/components/ui";
import type { Stats } from "@/features/admin/types";
import { useResource } from "@/hooks/use-resource";

export default function DashboardView() {
  const { request } = useAdmin();
  const [days, setDays] = useState(7);
  const stats = useResource(`stats:${days}`, () => request<Stats>("GET", "/api/admin/stats", { query: { days } }));
  const s = stats.data;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="How the assistant is being used and what patients ask about."
        actions={
          <>
            <label htmlFor="period" className="sr-only">
              Period
            </label>
            <Select id="period" value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-36">
              <option value={1}>Today</option>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </Select>
            <Button variant="secondary" onClick={stats.reload} aria-label="Refresh">
              <RefreshCw className={stats.loading ? "animate-spin" : ""} />
            </Button>
          </>
        }
      />

      {stats.error ? <ErrorNote className="mb-6">Could not load statistics.</ErrorNote> : null}

      {!s ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Conversations today" value={s.conversations_today} />
            <StatTile label="Patient messages today" value={s.user_messages_today} />
            <StatTile label="Bookings today" value={s.bookings_today} />
            <StatTile label="Upcoming appointments" value={s.upcoming_appointments} hint="Pending or confirmed" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile
              label="Messages in period"
              value={s.user_messages_in_period}
              hint={`${s.conversations_in_period} conversations`}
            />
            <StatTile
              label="Out-of-scope questions"
              value={`${Math.round(s.out_of_scope_rate * 100)}%`}
              hint="Politely declined"
            />
            <StatTile label="Emergencies flagged" value={s.emergencies} hint="Directed to 999" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="What patients ask about">
              <BarList items={s.intents} labels={INTENT_LABELS} />
            </Panel>
            <Panel title="Languages">
              <BarList items={s.languages} labels={LANG_LABELS} />
            </Panel>
          </div>

          <Panel title="Most asked questions">
            {s.top_questions.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No questions in this period yet</p>
            ) : (
              <ol className="divide-y divide-border">
                {s.top_questions.map((q, i) => (
                  <li key={q.key} className="flex items-center gap-4 py-3 text-sm">
                    <span className="w-5 text-muted-foreground tabular-nums">{i + 1}</span>
                    <span className="flex-1">{q.key}</span>
                    <span className="tabular-nums text-muted-foreground">{q.count}×</span>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      )}
    </>
  );
}
