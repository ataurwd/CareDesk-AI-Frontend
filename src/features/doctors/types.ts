export type Weekday = "sat" | "sun" | "mon" | "tue" | "wed" | "thu" | "fri";

export interface DaySchedule {
  day: Weekday;
  start: string;
  end: string;
  slot_minutes: number;
}

export interface Doctor {
  id: string;
  slug: string;
  name: string;
  name_bn: string;
  specialty: string;
  specialty_label: string;
  specialty_label_bn: string;
  designation: string;
  degrees: string[];
  experience_years: number;
  consultation_fee: number;
  follow_up_fee: number;
  languages: string[];
  room: string;
  schedule: DaySchedule[];
  bio: string;
  photo_url: string | null;
}

export interface Specialty {
  specialty: string;
  label: string;
  label_bn: string;
  doctor_count: number;
}
