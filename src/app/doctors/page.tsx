import type { Metadata } from "next";
import { Suspense } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { getDoctors } from "@/features/doctors/api";
import { DoctorCard } from "@/features/doctors/components/doctor-card";

export const metadata: Metadata = { title: "Doctors" };

async function DoctorGrid() {
  const doctors = await getDoctors().catch(() => null);

  if (doctors === null) {
    return (
      <Card>
        <CardContent className="text-sm text-muted-foreground">
          Could not load doctors. Make sure the backend is running on the configured API URL.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {doctors.map((doctor) => (
        <DoctorCard key={doctor.id} doctor={doctor} />
      ))}
    </div>
  );
}

function DoctorGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading doctors">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-xl border border-border bg-surface" />
      ))}
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="mb-10 max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-primary">Our doctors</p>
        <h1 className="text-3xl font-semibold sm:text-4xl">Find the right specialist</h1>
        <p className="text-muted-foreground">
          Consultation days, times and fees for every specialist at Shasthya Care Clinic.
        </p>
      </div>
      <Suspense fallback={<DoctorGridSkeleton />}>
        <DoctorGrid />
      </Suspense>
    </section>
  );
}
