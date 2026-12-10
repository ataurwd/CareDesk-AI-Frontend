"use client";

import { useState } from "react";

import { EmptyState, ErrorNote, Skeleton } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/form";
import { useAdmin } from "@/features/admin/auth";
import { PageHeader, StatusBadge, tableClass as t } from "@/features/admin/components/ui";
import type { Appointment, AppointmentStatus } from "@/features/admin/types";
import { useResource } from "@/hooks/use-resource";
import { ApiError } from "@/lib/api-client";

const STATUSES: AppointmentStatus[] = ["pending", "confirmed", "completed", "cancelled"];

export default function AppointmentsView() {
  const { request } = useAdmin();
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");
  const [phone, setPhone] = useState("");
  const [rowError, setRowError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  const query = { date, status, phone: phone.trim() };
  const list = useResource(`appointments:${JSON.stringify(query)}`, () =>
    request<Appointment[]>("GET", "/api/admin/appointments", { query }),
  );

  async function changeStatus(appointment: Appointment, next: AppointmentStatus) {
    setSaving(appointment.id);
    setRowError(null);
    try {
      await request("PATCH", `/api/admin/appointments/${appointment.id}`, { body: { status: next } });
      list.reload();
    } catch (error) {
      setRowError(error instanceof ApiError ? `${appointment.reference}: ${error.message}` : "Update failed");
    } finally {
      setSaving(null);
    }
  }

  return (
    <>
      <PageHeader title="Appointments" description="Bookings made by the assistant and the front desk." />

      <div className="mb-4 flex flex-wrap items-end gap-3" role="search">
        <div>
          <label htmlFor="f-date" className="mb-1 block text-xs font-medium text-muted-foreground">
            Date
          </label>
          <Input id="f-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-44" />
        </div>
        <div>
          <label htmlFor="f-status" className="mb-1 block text-xs font-medium text-muted-foreground">
            Status
          </label>
          <Select id="f-status" value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="f-phone" className="mb-1 block text-xs font-medium text-muted-foreground">
            Phone
          </label>
          <Input
            id="f-phone"
            inputMode="tel"
            placeholder="01XXXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-44"
          />
        </div>
        {(date || status || phone) && (
          <button
            type="button"
            onClick={() => {
              setDate("");
              setStatus("");
              setPhone("");
            }}
            className="h-10 text-sm font-medium text-primary hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {rowError && <ErrorNote className="mb-4">{rowError}</ErrorNote>}
      {list.error ? <ErrorNote className="mb-4">Could not load appointments.</ErrorNote> : null}

      {!list.data ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : list.data.length === 0 ? (
        <EmptyState title="No appointments found">Try another date or clear the filters.</EmptyState>
      ) : (
        <div className={t.wrap}>
          <table className={t.table}>
            <thead>
              <tr>
                <th className={t.th}>Reference</th>
                <th className={t.th}>Patient</th>
                <th className={t.th}>Doctor</th>
                <th className={t.th}>Date &amp; time</th>
                <th className={t.th}>Source</th>
                <th className={t.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.data.map((a) => (
                <tr key={a.id} className={t.row}>
                  <td className={`${t.td} font-mono text-xs`}>{a.reference}</td>
                  <td className={t.td}>
                    <p className="font-medium">{a.patient_name}</p>
                    <p className="text-xs text-muted-foreground">{a.phone}</p>
                  </td>
                  <td className={t.td}>{a.doctor_name ?? "—"}</td>
                  <td className={`${t.td} tabular-nums`}>
                    {a.date} <span className="text-muted-foreground">· {a.time}</span>
                  </td>
                  <td className={`${t.td} text-muted-foreground`}>{a.source === "ai_agent" ? "AI assistant" : a.source}</td>
                  <td className={t.td}>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={a.status} />
                      <label htmlFor={`st-${a.id}`} className="sr-only">
                        Change status for {a.reference}
                      </label>
                      <Select
                        id={`st-${a.id}`}
                        value={a.status}
                        disabled={saving === a.id}
                        onChange={(e) => changeStatus(a, e.target.value as AppointmentStatus)}
                        className="h-8 w-32 text-xs"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
