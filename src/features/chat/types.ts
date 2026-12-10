export type Intent =
  | "clinic_info"
  | "appointment"
  | "medical_advice"
  | "emergency"
  | "out_of_scope"
  | "greeting";

export interface AppointmentSummary {
  doctor_slug: string;
  doctor: string;
  specialty: string;
  date: string;
  weekday: string;
  time: string;
  room: string;
  fee_bdt: number;
  patient_name: string;
  phone: string;
  reference?: string;
  status?: string;
  /** Old date/time of a rescheduled appointment, e.g. "Saturday, 2027-01-09 11:00". */
  previous?: string;
}

export type AppointmentCardStatus =
  | "proposed"
  | "booked"
  | "found"
  | "cancel_proposed"
  | "cancelled"
  | "reschedule_proposed"
  | "rescheduled";

export interface AppointmentCardData {
  status: AppointmentCardStatus;
  appointment: AppointmentSummary;
}

export type StreamEvent =
  | { event: "start"; data: { session_id: string } }
  | { event: "meta"; data: { intent: Intent; lang: string } }
  | { event: "tool_status"; data: { tool: string; label: string } }
  | { event: "appointment"; data: AppointmentCardData }
  | { event: "emergency"; data: { number: string; hotline: string } }
  | { event: "token"; data: { text: string } }
  | { event: "done"; data: { session_id: string; intent: Intent; lang: string; text: string; tools_used: string[] } }
  | { event: "error"; data: { message: string } };

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  pending?: boolean;
  error?: boolean;
  emergency?: boolean;
  appointments?: AppointmentCardData[];
}

export interface HistoryResponse {
  session_id: string;
  messages: { role: "user" | "assistant"; content: string; ts: string }[];
}
