export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "owner" | "staff";
  created_at: string;
}

export interface CountItem {
  key: string;
  count: number;
}

export interface Stats {
  days: number;
  conversations_today: number;
  user_messages_today: number;
  bookings_today: number;
  upcoming_appointments: number;
  conversations_in_period: number;
  user_messages_in_period: number;
  intents: CountItem[];
  languages: CountItem[];
  out_of_scope_rate: number;
  emergencies: number;
  top_questions: CountItem[];
}

export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface Appointment {
  id: string;
  reference: string;
  doctor_id: string;
  doctor_slug: string | null;
  doctor_name: string | null;
  patient_name: string;
  phone: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  source: string;
  notes: string | null;
  created_at: string;
}

export type KBCategory = "faq" | "policy" | "service" | "about";

export interface KBDocument {
  id: string;
  slug: string;
  title: string;
  category: KBCategory;
  lang: "en" | "bn";
  content: string;
  question: string | null;
  topic: string | null;
  tags: string[];
  updated_at: string;
}

export interface ConversationSummary {
  session_id: string;
  turns: number;
  last_message: string | null;
  last_intent: string | null;
  lang: string | null;
  had_emergency: boolean;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  session_id: string;
  messages: { role: "user" | "assistant"; content: string; intent: string | null; lang: string | null; ts: string }[];
  created_at: string;
  updated_at: string;
}
