import { apiGet } from "@/lib/api-client";

import type { Doctor, Specialty, Weekday } from "./types";

export function getDoctors(params: { specialty?: string; day?: Weekday; q?: string } = {}) {
  return apiGet<Doctor[]>("/api/doctors", params);
}

export function getDoctor(slug: string) {
  return apiGet<Doctor>(`/api/doctors/${encodeURIComponent(slug)}`);
}

export function getSpecialties() {
  return apiGet<Specialty[]>("/api/doctors/specialties");
}
