"use client";

import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorNote, Skeleton } from "@/components/ui/feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { useAdmin } from "@/features/admin/auth";
import { PageHeader, tableClass as t } from "@/features/admin/components/ui";
import type { DaySchedule, Doctor, Weekday } from "@/features/doctors/types";
import { useResource } from "@/hooks/use-resource";
import { ApiError } from "@/lib/api-client";
import { formatBdt } from "@/lib/utils";

type AdminDoctor = Doctor & { active: boolean };
type Draft = Omit<AdminDoctor, "id"> & { degreesText: string };

const DAYS: Weekday[] = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"];

const EMPTY: Draft = {
  slug: "", name: "", name_bn: "", specialty: "", specialty_label: "", specialty_label_bn: "",
  designation: "", degrees: [], degreesText: "", experience_years: 0, consultation_fee: 1000,
  follow_up_fee: 600, languages: ["Bangla", "English"], room: "", bio: "", photo_url: null, active: true,
  schedule: [{ day: "sat", start: "17:00", end: "21:00", slot_minutes: 15 }],
};

function toDraft(d: AdminDoctor): Draft {
  return { ...d, degreesText: d.degrees.join(", ") };
}

function DoctorForm({
  initial,
  originalSlug,
  onSaved,
  onCancel,
}: {
  initial: Draft;
  originalSlug: string | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const { request } = useAdmin();
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const setSession = (i: number, patch: Partial<DaySchedule>) =>
    set("schedule", draft.schedule.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const { degreesText, ...rest } = draft;
    const body = { ...rest, degrees: degreesText.split(",").map((x) => x.trim()).filter(Boolean) };
    try {
      if (originalSlug) await request("PUT", `/api/admin/doctors/${originalSlug}`, { body });
      else await request("POST", "/api/admin/doctors", { body });
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const text = (key: keyof Draft, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <Field label={label} htmlFor={`doc-${key}`}>
      <Input
        id={`doc-${key}`}
        value={String(draft[key] ?? "")}
        onChange={(e) => set(key, (props.type === "number" ? Number(e.target.value) : e.target.value) as never)}
        {...props}
      />
    </Field>
  );

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {text("name", "Name", { required: true })}
        {text("name_bn", "Name (Bangla)", { required: true })}
        {text("slug", "Slug", { required: true, pattern: "[a-z0-9]+(-[a-z0-9]+)*" })}
        {text("designation", "Designation", { required: true })}
        {text("specialty", "Specialty key", { required: true, pattern: "[a-z_]+", placeholder: "cardiology" })}
        {text("specialty_label", "Specialty label", { required: true })}
        {text("specialty_label_bn", "Specialty label (Bangla)", { required: true })}
        {text("degreesText", "Degrees", { placeholder: "MBBS, FCPS" })}
        {text("consultation_fee", "Consultation fee (৳)", { type: "number", min: 0, required: true })}
        {text("follow_up_fee", "Follow-up fee (৳)", { type: "number", min: 0, required: true })}
        {text("experience_years", "Experience (years)", { type: "number", min: 0, required: true })}
        {text("room", "Room", { required: true })}
      </div>
      <Field label="About" htmlFor="doc-bio">
        <Textarea id="doc-bio" rows={3} required value={draft.bio} onChange={(e) => set("bio", e.target.value)} />
      </Field>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Weekly schedule</legend>
        {draft.schedule.map((s, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <Select
              aria-label="Day"
              value={s.day}
              onChange={(e) => setSession(i, { day: e.target.value as Weekday })}
              className="w-24"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
            <Input aria-label="Start" type="time" value={s.start} onChange={(e) => setSession(i, { start: e.target.value })} className="w-32" />
            <span className="text-muted-foreground">–</span>
            <Input aria-label="End" type="time" value={s.end} onChange={(e) => setSession(i, { end: e.target.value })} className="w-32" />
            <Select
              aria-label="Slot length"
              value={s.slot_minutes}
              onChange={(e) => setSession(i, { slot_minutes: Number(e.target.value) })}
              className="w-28"
            >
              {[10, 15, 20, 30, 45, 60].map((m) => (
                <option key={m} value={m}>
                  {m} min
                </option>
              ))}
            </Select>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-label="Remove session"
              onClick={() => set("schedule", draft.schedule.filter((_, j) => j !== i))}
            >
              <X />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => set("schedule", [...draft.schedule, { day: "sun", start: "17:00", end: "21:00", slot_minutes: 15 }])}
        >
          <Plus /> Add session
        </Button>
      </fieldset>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={draft.active} onChange={(e) => set("active", e.target.checked)} className="size-4 accent-(--primary)" />
        Visible to patients and the assistant
      </label>

      {error && <ErrorNote>{error}</ErrorNote>}
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving || draft.schedule.length === 0}>
          {saving ? "Saving…" : "Save doctor"}
        </Button>
      </div>
    </form>
  );
}

export default function DoctorsView() {
  const { request } = useAdmin();
  const [editing, setEditing] = useState<{ draft: Draft; slug: string | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const list = useResource("admin-doctors", () => request<AdminDoctor[]>("GET", "/api/admin/doctors"));

  async function deactivate(doctor: AdminDoctor) {
    if (!window.confirm(`Hide ${doctor.name} from patients and the assistant? Past appointments are kept.`)) return;
    setError(null);
    try {
      await request("DELETE", `/api/admin/doctors/${doctor.slug}`);
      list.reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Update failed");
    }
  }

  return (
    <>
      <PageHeader
        title="Doctors"
        description="Schedules and fees here are what the assistant tells patients."
        actions={
          <Button onClick={() => setEditing({ draft: EMPTY, slug: null })}>
            <Plus /> Add doctor
          </Button>
        }
      />
      {error && <ErrorNote className="mb-4">{error}</ErrorNote>}
      {list.error ? <ErrorNote className="mb-4">Could not load doctors.</ErrorNote> : null}

      {!list.data ? (
        <Skeleton className="h-96 rounded-xl" />
      ) : list.data.length === 0 ? (
        <EmptyState title="No doctors yet" />
      ) : (
        <div className={t.wrap}>
          <table className={t.table}>
            <thead>
              <tr>
                <th className={t.th}>Doctor</th>
                <th className={t.th}>Specialty</th>
                <th className={t.th}>Sits on</th>
                <th className={t.th}>Fee</th>
                <th className={t.th}>Status</th>
                <th className={`${t.th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.data.map((d) => (
                <tr key={d.id} className={t.row}>
                  <td className={t.td}>
                    <p className="font-medium">{d.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.designation} · Room {d.room}
                    </p>
                  </td>
                  <td className={t.td}>{d.specialty_label}</td>
                  <td className={`${t.td} capitalize text-muted-foreground`}>
                    {[...new Set(d.schedule.map((s) => s.day))].join(", ")}
                  </td>
                  <td className={`${t.td} tabular-nums`}>{formatBdt(d.consultation_fee)}</td>
                  <td className={t.td}>{d.active ? <Badge variant="primary">Active</Badge> : <Badge>Hidden</Badge>}</td>
                  <td className={`${t.td} text-right`}>
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" aria-label={`Edit ${d.name}`} onClick={() => setEditing({ draft: toDraft(d), slug: d.slug })}>
                        <Pencil />
                      </Button>
                      {d.active && (
                        <Button size="sm" variant="ghost" aria-label={`Hide ${d.name}`} onClick={() => deactivate(d)}>
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.slug ? "Edit doctor" : "Add doctor"}
        className="max-w-3xl"
      >
        {editing && (
          <DoctorForm
            initial={editing.draft}
            originalSlug={editing.slug}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              list.reload();
            }}
          />
        )}
      </Modal>
    </>
  );
}
