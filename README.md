# Golden Hands Wellness

> *Free your mind.*
> Professional massage services delivered directly to you.

A polished Next.js prototype of a B2B wellness SaaS for office massage booking, employee stress tracking, corporate wellness analytics, an AI-style wellness assistant, and a Stripe-shaped checkout. Built for the Moroccan market — prices in MAD, names and language references aligned to Casablanca / Rabat.

## Quick start

```bash
git clone <repo>
cd golden-hands-wellness
npm install
npm run db:setup        # migrates SQLite + seeds demo data
npm run dev             # → http://localhost:3000
```

No external accounts, API keys, or services required.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Employee | `sara@atlaslabs.co` | (anything) |
| Admin | `karim@atlaslabs.co` | (anything) |

## Demo script

1. **Marketing** — open `/`, scroll the landing page, visit `/pricing`, `/for-companies`, `/for-employees`.
2. **Checkout** — from `/pricing`, click the Team plan's "Start free trial" → fill the (demo) card form → success screen.
3. **Employee** — sign in as `sara@atlaslabs.co`:
   - Dashboard with stress card, mood check-in, trend chart, streak, assistant peek.
   - **Book a massage** — 4-step wizard (office → duration → time → confirm) → appears in Sessions.
   - **Mood** — daily check-in + 30-day heatmap + insights.
   - **Assistant** — chat: "I feel stressed" returns a tailored suggestion.
4. **Admin** — sign in as `karim@atlaslabs.co`:
   - Overview, Team (searchable + drawer), Burnout heatmap, Reports, Budget.
5. **Theme** — toggle light/dark in the top bar. **Mobile** — resize to 375px; use the bottom-sheet menu.

## Features

- **Marketing site** — landing, pricing (MAD), for-companies, for-employees
- **Auth** — mock Clerk-shaped cookie sessions, role-aware redirects
- **Employee** — dashboard, 4-step booking wizard, mood tracking, sessions, therapist roster, AI-style assistant chat
- **Admin** — wellness overview, searchable team, burnout monitoring, monthly reports, budget
- **Checkout** — Stripe-shaped payment UI (demo, no charge)
- **Design system** — Tailwind v4 tokens, dark/light, Framer Motion, glassmorphism, fully responsive

## Scripts

- `npm run dev` — Next.js dev server
- `npm run build` — production build
- `npm run start` — production server
- `npm test` — Vitest suite
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — ESLint
- `npm run db:setup` — migrate + seed
- `npm run db:seed` — re-seed only
- `npm run db:studio` — Prisma Studio
- `npm run db:reset` — wipe + re-migrate + re-seed

## Routes

**Public:** `/` · `/pricing` · `/for-companies` · `/for-employees` · `/sign-in` · `/sign-up` · `/checkout/[plan]`
**Employee:** `/dashboard` · `/book` · `/mood` · `/sessions` · `/therapists` · `/therapists/[id]` · `/assistant`
**Admin:** `/admin` · `/admin/team` · `/admin/burnout` · `/admin/reports` · `/admin/reports/[id]` · `/admin/budget`

## Tech

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Recharts · Prisma · SQLite · shadcn-style primitives (custom) · Radix · Lucide · DM Serif Display · Manrope.

## What's mocked

This is a high-fidelity prototype. Auth (cookie shim, not Clerk), payments (no real Stripe charge), and the assistant (deterministic suggestion engine, not an LLM) are mocked behind production-shaped interfaces so they can be swapped for live services without restructuring. The database is real (Prisma + SQLite) and seeded with realistic demo data.

Spec & plans: [`docs/superpowers/`](docs/superpowers/)
