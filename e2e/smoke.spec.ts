import { expect, test, type Page, type Route } from "@playwright/test";

/**
 * UI smoke tests. Every backend call is mocked, so no API server or Gemini key is needed:
 * these check that the UI renders, streams and reacts to the backend's events correctly.
 */

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
};

async function mockApi(page: Page, path: string, handler: (route: Route) => Promise<void> | void) {
  await page.route(`**${path}`, async (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    return handler(route);
  });
}

function sse(events: [string, object][]) {
  return events.map(([event, data]) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`).join("");
}

const APPOINTMENT = {
  doctor_slug: "dr-zahid-hasan",
  doctor: "Dr. Zahid Hasan",
  specialty: "Ophthalmology (Eye)",
  date: "2027-01-09",
  weekday: "Saturday",
  time: "10:00",
  room: "109",
  fee_bdt: 800,
  patient_name: "Test Patient",
  phone: "01700000001",
};

test("home page renders and the chat widget opens", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("front desk");
  await page.getByRole("button", { name: "Chat with CareDesk" }).click();
  await expect(page.locator("#chat-widget-panel")).toBeVisible();
  await expect(page.locator("#chat-widget-panel").getByText("Which cardiologists do you have?")).toBeVisible();
});

test("chat streams tool status, text and an appointment card", async ({ page }) => {
  await mockApi(page, "/api/chat", (route) =>
    route.fulfill({
      status: 200,
      headers: { ...CORS, "content-type": "text/event-stream" },
      body: sse([
        ["start", { session_id: "e2e-session-0001" }],
        ["meta", { intent: "appointment", lang: "en" }],
        ["tool_status", { tool: "book_appointment", label: "Preparing your appointment…" }],
        ["appointment", { status: "proposed", appointment: APPOINTMENT }],
        ["token", { text: "Here is your **appointment** summary. " }],
        ["token", { text: "Shall I confirm it?" }],
        ["done", { session_id: "e2e-session-0001", intent: "appointment", lang: "en",
          text: "Here is your **appointment** summary. Shall I confirm it?", tools_used: ["book_appointment"] }],
      ]),
    }),
  );

  await page.goto("/chat");
  await page.getByLabel("Ask about doctors, schedules, fees or tests…").fill("Book Dr. Zahid on Saturday 10 AM");
  await page.keyboard.press("Enter");

  const log = page.getByRole("log");
  await expect(log.getByText("Shall I confirm it?")).toBeVisible();
  await expect(log.locator("strong", { hasText: "appointment" })).toBeVisible(); // markdown bold
  await expect(log.getByText("Please confirm your appointment")).toBeVisible();
  await expect(log.getByText("Dr. Zahid Hasan")).toBeVisible();
  await expect(log.getByRole("button", { name: "Confirm booking" })).toBeEnabled();
});

test("emergency replies show the 999 banner", async ({ page }) => {
  await mockApi(page, "/api/chat", (route) =>
    route.fulfill({
      status: 200,
      headers: { ...CORS, "content-type": "text/event-stream" },
      body: sse([
        ["start", { session_id: "e2e-session-0002" }],
        ["meta", { intent: "emergency", lang: "en" }],
        ["emergency", { number: "999", hotline: "10650" }],
        ["token", { text: "This may be a medical emergency. Call 999 now." }],
        ["done", { session_id: "e2e-session-0002", intent: "emergency", lang: "en",
          text: "This may be a medical emergency. Call 999 now.", tools_used: [] }],
      ]),
    }),
  );
  await page.goto("/chat");
  await page.getByLabel("Ask about doctors, schedules, fees or tests…").fill("My father has chest pain");
  await page.keyboard.press("Enter");
  const banner = page.getByRole("alert").filter({ hasText: "This may be an emergency" });
  await expect(banner).toBeVisible();
  await expect(banner.getByRole("link", { name: "Call 999" })).toHaveAttribute("href", "tel:999");
});

test("rate-limited chat shows a friendly error", async ({ page }) => {
  await mockApi(page, "/api/chat", (route) =>
    route.fulfill({ status: 429, headers: { ...CORS, "content-type": "application/json" },
      body: JSON.stringify({ detail: "Too many requests" }) }),
  );
  await page.goto("/chat");
  await page.getByLabel("Ask about doctors, schedules, fees or tests…").fill("hello");
  await page.keyboard.press("Enter");
  await expect(page.getByText("You're sending messages too quickly")).toBeVisible();
});

test("Bangla toggle switches the interface language", async ({ page }) => {
  await page.goto("/chat");
  await page.getByRole("button", { name: "বাংলা" }).click();
  await expect(page.getByLabel("ডাক্তার, সময়সূচি, ফি বা টেস্ট সম্পর্কে জিজ্ঞেস করুন…")).toBeVisible();
  await expect(page.getByText("ক্লিনিক কখন খোলা থাকে?")).toBeVisible();
});

test("admin requires login and shows the dashboard", async ({ page }) => {
  await mockApi(page, "/api/admin/login", (route) =>
    route.fulfill({ status: 200, headers: CORS, json: { access_token: "e2e-token", token_type: "bearer", expires_in: 3600 } }),
  );
  await mockApi(page, "/api/admin/me", (route) =>
    route.fulfill({ status: 200, headers: CORS, json: {
      id: "1", email: "admin@test.example", name: "E2E Admin", role: "owner", created_at: "2026-12-10T00:00:00Z" } }),
  );
  await mockApi(page, "/api/admin/stats?*", (route) =>
    route.fulfill({ status: 200, headers: CORS, json: {
      days: 7, conversations_today: 12, user_messages_today: 30, bookings_today: 4, upcoming_appointments: 9,
      conversations_in_period: 40, user_messages_in_period: 120,
      intents: [{ key: "clinic_info", count: 80 }, { key: "out_of_scope", count: 10 }],
      languages: [{ key: "banglish", count: 70 }, { key: "en", count: 50 }],
      out_of_scope_rate: 0.083, emergencies: 2,
      top_questions: [{ key: "cardiology doctor ke ke ache?", count: 6 }] } }),
  );

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);

  await page.getByLabel("Email").fill("admin@test.example");
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("E2E Admin")).toBeVisible();
  await expect(page.getByText("Clinic information")).toBeVisible();
  await expect(page.getByText("cardiology doctor ke ke ache?")).toBeVisible();
});

test("existing appointment can be found and a cancellation confirmed", async ({ page }) => {
  const found = { ...APPOINTMENT, reference: "SC-1A2B3C", status: "confirmed" };
  await mockApi(page, "/api/chat", (route) =>
    route.fulfill({
      status: 200,
      headers: { ...CORS, "content-type": "text/event-stream" },
      body: sse([
        ["start", { session_id: "e2e-session-0003" }],
        ["meta", { intent: "appointment", lang: "en" }],
        ["tool_status", { tool: "find_my_appointments", label: "Looking up your appointments…" }],
        ["appointment", { status: "found", appointment: found }],
        ["appointment", { status: "cancel_proposed", appointment: found }],
        ["token", { text: "Your appointment is on Saturday at 10:00 AM. Cancel it?" }],
        ["done", { session_id: "e2e-session-0003", intent: "appointment", lang: "en",
          text: "Your appointment is on Saturday at 10:00 AM. Cancel it?", tools_used: ["find_my_appointments"] }],
      ]),
    }),
  );
  await page.goto("/chat");
  await page.getByLabel("Ask about doctors, schedules, fees or tests…").fill("I want to cancel my appointment");
  await page.keyboard.press("Enter");

  const log = page.getByRole("log");
  await expect(log.getByText("Your appointment", { exact: true })).toBeVisible();
  await expect(log.getByText("Cancel this appointment?")).toBeVisible();
  await expect(log.getByText("SC-1A2B3C").first()).toBeVisible();
  // Only the newest card has buttons.
  await expect(log.getByRole("button", { name: "Yes, cancel it" })).toHaveCount(1);
  await expect(log.getByRole("button", { name: "Keep it" })).toBeVisible();
});
