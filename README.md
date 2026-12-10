# CareDesk AI — Frontend

Next.js (App Router) + TypeScript + Tailwind CSS v4.

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                  # http://localhost:3001
```

## Structure

```
src/
  app/(site)/          public pages: /, /doctors, /chat (navbar, footer, floating chat widget)
  app/admin/           /admin/login and the admin panel (dashboard, appointments,
                       conversations, knowledge-base, doctors)
  features/<feature>/  feature modules: chat (SSE client, useChat, widget), doctors, admin (auth, shell)
  hooks/               useResource (data loading)
  components/ui/       design-system primitives (Button, Card, Badge — shadcn/ui style)
  components/layout/   Navbar, Footer
  lib/                 api-client.ts (typed fetch), browser-store.ts (local/sessionStorage state), utils.ts
  config/site.ts       clinic name, nav, API URL
  styles/globals.css   design tokens (slate neutrals, teal #0F766E accent, Inter + Hind Siliguri)
```

Scripts: `npm run lint`, `npm run typecheck`, `npm run build`.

## Admin panel

Open http://localhost:3001/admin and sign in with an account created on the backend
(`python -m scripts.create_admin you@example.com "Your Name" --role owner`).
