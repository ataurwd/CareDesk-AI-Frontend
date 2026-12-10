# CareDesk AI — Frontend

The web app for **CareDesk AI**, an AI front-desk assistant for a (fictional) clinic in Dhaka.
Patients chat in English, Bangla or Banglish to find doctors, check prices, and book, look up,
move or cancel appointments; clinic staff manage everything from an admin panel.

**Backend & AI agent:** [CareDesk-AI-backend](https://github.com/ataurwd/CareDesk-AI-backend)
(FastAPI, Gemini, MongoDB) — architecture, evaluation results and the deploy guide live there.

![Home page](docs/screenshots/home.png)

| Chat: booking with a confirmation card | Chat: emergency handling |
|---|---|
| ![Chat booking](docs/screenshots/chat-booking.png) | ![Emergency](docs/screenshots/chat-emergency.png) |

| Admin: dashboard | Admin: knowledge-base editor |
|---|---|
| ![Dashboard](docs/screenshots/admin-dashboard.png) | ![Knowledge base](docs/screenshots/admin-knowledge-base.png) |

| Doctors directory | Admin: conversations | Mobile chat widget |
|---|---|---|
| ![Doctors](docs/screenshots/doctors.png) | ![Conversations](docs/screenshots/admin-conversations.png) | ![Mobile](docs/screenshots/mobile-widget.png) |

## Features

- **Streaming chat** — reads the backend's Server-Sent Events over `fetch()`: live tool status
  ("Checking free appointment times…"), reply text, appointment cards (booking, found,
  reschedule and cancel — each with its own Confirm / Keep buttons),
  and a red emergency banner with click-to-call 999. Available as a full page (`/chat`) and as
  a floating widget on every page; the chat survives a page reload.
- **Bangla / English UI** toggle (the assistant itself replies in whatever language you write).
- **Doctors directory** with specialty and weekday filters and "Ask AI to book" deep links.
- **Admin panel** — dashboard (usage, intents, languages, top questions), appointments with
  status changes, conversation transcripts, knowledge-base editor (re-embeds automatically),
  and a doctor editor with weekly schedules.
- **Design** — calm healthcare look: slate neutrals, one teal accent, Inter + Hind Siliguri,
  8-px spacing. Lighthouse accessibility **100** on home, chat and doctors (production build).

## Tech stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 ·
lucide-react · Playwright. UI primitives (button, card, form fields, `<dialog>` modal) are
written in-house — no component library dependency.

## Run locally

Node 24+ and the backend running on port 8000.

```bash
npm install
cp .env.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                     # http://localhost:3001
```

Admin panel: <http://localhost:3001/admin> — create an account on the backend with
`python -m scripts.bootstrap --admin-email you@example.com` (or `scripts.create_admin`).

| Script | What it does |
|---|---|
| `npm run lint` · `npm run typecheck` · `npm run build` | quality checks (also run in CI) |
| `npm run test:e2e` | Playwright smoke tests with a mocked API — no backend or Gemini needed |

## Deploy (Vercel)

Import the repo in Vercel (Next.js is detected), set `NEXT_PUBLIC_API_URL` to the backend URL,
and add the Vercel URL to the backend's `CORS_ORIGINS`. Full guide:
[backend DEPLOY.md](https://github.com/ataurwd/CareDesk-AI-backend/blob/main/DEPLOY.md).
A `Dockerfile` (standalone output) is included for self-hosting.

## Structure

```
src/
  app/(site)/          public pages: /, /doctors, /chat (navbar, footer, floating chat widget)
  app/admin/           /admin/login and the panel: dashboard, appointments, conversations,
                       knowledge-base, doctors (server page → client view)
  features/chat/       SSE client, useChat hook, panel, widget, cards, i18n
  features/admin/      auth provider (token in localStorage), shell, admin UI pieces
  features/doctors/    API calls, types, doctor card
  components/ui/       Button, Card, Badge, form fields, Modal, feedback states
  hooks/               useResource (data loading with reload)
  lib/                 api-client, browser-store (local/sessionStorage as React state), utils
  styles/globals.css   design tokens
e2e/                   Playwright smoke tests
```

---

Portfolio project. Shasthya Care Clinic and its doctors are fictional. The assistant does not
give medical advice.
