import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { getDoctors, getSpecialties } from "@/features/doctors/api";
import { DoctorCard } from "@/features/doctors/components/doctor-card";
import type { Weekday } from "@/features/doctors/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Doctors" };

const DAYS: { key: Weekday; label: string }[] = [
  { key: "sat", label: "Sat" }, { key: "sun", label: "Sun" }, { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" }, { key: "wed", label: "Wed" }, { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
];

type Filters = { specialty?: string; day?: Weekday };

function href(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.specialty) params.set("specialty", filters.specialty);
  if (filters.day) params.set("day", filters.day);
  const query = params.toString();
  return query ? `/doctors?${query}` : "/doctors";
}

function Chip({ active, href: to, children }: { active: boolean; href: string; children: React.ReactNode }) {
  return (
    <Link
      href={to}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-surface text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

async function DoctorDirectory({ searchParams }: { searchParams: PageProps<"/doctors">["searchParams"] }) {
  const params = await searchParams;
  const specialty = typeof params.specialty === "string" ? params.specialty : undefined;
  const dayParam = typeof params.day === "string" ? params.day : undefined;
  const day = DAYS.some((d) => d.key === dayParam) ? (dayParam as Weekday) : undefined;

  const [doctors, specialties] = await Promise.all([
    getDoctors({ specialty, day }).catch(() => null),
    getSpecialties().catch(() => []),
  ]);

  return (
    <>
      <div className="mb-8 space-y-4">
        <div className="flex flex-wrap gap-2" aria-label="Filter by specialty">
          <Chip active={!specialty} href={href({ day })}>
            All specialties
          </Chip>
          {specialties.map((s) => (
            <Chip key={s.specialty} active={specialty === s.specialty} href={href({ specialty: s.specialty, day })}>
              {s.label} <span className="opacity-70">· {s.doctor_count}</span>
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" aria-label="Filter by day">
          <span className="mr-1 text-xs font-medium text-muted-foreground">Sits on</span>
          <Chip active={!day} href={href({ specialty })}>
            Any day
          </Chip>
          {DAYS.map((d) => (
            <Chip key={d.key} active={day === d.key} href={href({ specialty, day: d.key })}>
              {d.label}
            </Chip>
          ))}
        </div>
      </div>

      {doctors === null ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">
            Could not load doctors. Make sure the backend is running on the configured API URL.
          </CardContent>
        </Card>
      ) : doctors.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">
            No doctor matches these filters.{" "}
            <Link href="/doctors" className="font-medium text-primary hover:underline">
              Clear filters
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}
    </>
  );
}

function DirectorySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading doctors">
      <Skeleton className="mb-8 h-20" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-80 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function DoctorsPage({ searchParams }: PageProps<"/doctors">) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="mb-10 max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-primary">Our doctors</p>
        <h1 className="text-3xl font-semibold sm:text-4xl">Find the right specialist</h1>
        <p className="text-muted-foreground">
          Consultation days, times and fees for every specialist at Shasthya Care Clinic. Ask our assistant to
          check free slots and book.
        </p>
      </div>
      <Suspense fallback={<DirectorySkeleton />}>
        <DoctorDirectory searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
