# Golden Hands Wellness

> *Free your mind.*
> Professional massage services delivered directly to you.

A polished Next.js prototype of a B2B wellness SaaS for office massage booking, employee stress tracking, and corporate wellness analytics. Built for the Moroccan market — prices in MAD, names and language references aligned to Casablanca / Rabat.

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
| Admin | `amine@atlaslabs.co` | (anything) |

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

## Tech

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Prisma · SQLite · shadcn-style primitives (custom) · Radix · Lucide · DM Serif Display · Manrope.

## Status

Phase 1 (this branch): foundation, design system, marketing site, auth UI. Phases 2–5 (employee shell, booking, admin, polish) follow.

Spec: [`docs/superpowers/specs/2026-05-28-golden-hands-wellness-design.md`](docs/superpowers/specs/2026-05-28-golden-hands-wellness-design.md)
Plan: [`docs/superpowers/plans/2026-05-28-phase-1-foundation-and-marketing.md`](docs/superpowers/plans/2026-05-28-phase-1-foundation-and-marketing.md)
