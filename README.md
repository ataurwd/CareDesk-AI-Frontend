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
  app/                 routes (/, /doctors) and the root layout
  features/<feature>/  feature modules: chat, doctors, admin — components, api.ts, types.ts
  components/ui/       design-system primitives (Button, Card, Badge — shadcn/ui style)
  components/layout/   Navbar, Footer
  lib/                 api-client.ts (typed fetch), utils.ts
  config/site.ts       clinic name, nav, API URL
  styles/globals.css   design tokens (slate neutrals, teal #0F766E accent, Inter + Hind Siliguri)
```

Scripts: `npm run lint`, `npm run typecheck`, `npm run build`.
