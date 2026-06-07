# Golden Hands — Go-Live Guide

How to take this prototype from `localhost` to (1) a **live portfolio demo** and (2) a **real business**. The two goals share the same first steps, then fork.

> **Honest framing:** the app is ~25–30% of a real business. The database is real, but auth, payments, and the AI assistant are *mocked* (easy to swap — see "What's mocked"). The other 70% is operations: therapists, payments, legal, and winning your first company.

---

## What's mocked (and the exact file to swap)

| Mocked now | File | Real replacement |
|---|---|---|
| Auth (cookie shim) | `src/lib/auth.ts` | Clerk or Auth.js |
| Payments (fake 1.5s success) | `src/app/api/checkout/[plan]/route.ts`, `src/components/checkout/checkout-form.tsx` | Local Morocco gateway (see below) |
| AI assistant (keyword rules) | `src/lib/assistant.ts`, `src/app/api/assistant/suggest/route.ts` | An LLM API (optional — the mock is fine for launch) |
| Demo data (Atlas Labs, fake therapists) | `prisma/seed.ts` | Real companies + therapists you onboard |

---

## PHASE 0 — Deploy the demo live (serves BOTH goals)

Goal: a public URL like `https://goldenhands.ma` (or a free `*.vercel.app`) where the full demo works, including writes (booking, mood check-ins).

### 0.1 Move the database to Postgres (required for a live deploy)
SQLite (`prisma/dev.db`) is a local file — on a serverless host like Vercel the filesystem is read-only, so bookings/mood writes would fail. Switch to a hosted Postgres:

1. Create a free Postgres DB at **[neon.tech](https://neon.tech)** (or Supabase). Copy the connection string.
2. In `prisma/schema.prisma`, change the datasource provider:
   ```prisma
   datasource db {
     provider = "postgresql"   // was: "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
3. Set `DATABASE_URL` to the Neon string (locally in `.env`, and in Vercel's env settings).
4. Run `npx prisma migrate dev --name init-postgres` then `npm run db:seed`.

   > Keep using SQLite locally if you prefer — just don't commit the provider change until you're ready to deploy, or use a separate `.env` per environment. (Ask me and I'll set this up cleanly.)

### 0.2 Push to GitHub
```bash
gh repo create golden-hands-wellness --private --source=. --push
```
(or create the repo on github.com and `git push`)

### 0.3 Deploy on Vercel
1. Go to **[vercel.com](https://vercel.com)** → "Add New Project" → import the GitHub repo.
2. Add environment variables: `DATABASE_URL` (Neon) and `NEXT_PUBLIC_SITE_URL` (your final URL, e.g. `https://goldenhands.ma`).
3. Deploy. Vercel runs `npm run build` automatically.
4. After first deploy, seed the production DB: from your machine with the production `DATABASE_URL`, run `npm run db:seed`.

### 0.4 Point a domain (optional but worth it)
Buy a `.ma` or `.com` domain, add it in Vercel → Domains, follow the DNS instructions. Set `NEXT_PUBLIC_SITE_URL` to it so the social share card resolves correctly.

**At this point you have a live, shareable, fully-clickable demo.** That alone completes the portfolio goal's foundation and gives you a sales asset.

---

## PHASE 1 — Portfolio track (finish the showcase)

If the goal is showing this off (employers, clients, a startup concept):

- ✅ Live URL (Phase 0) — the single biggest win.
- Add a short "About this project" note or a Loom walkthrough.
- Keep the demo accounts (`sara@…`, `karim@…`) working so visitors can log in instantly — consider adding a "Try as employee / Try as admin" one-click button on the sign-in page.
- Make sure dark mode + mobile look great (they do).
- Pin the GitHub repo with a strong README (already refreshed).

You're essentially **done** here once it's deployed. This is a genuinely impressive full-stack piece.

---

## PHASE 2 — Business track (make it real)

Only invest here once you've **validated demand** (see "Recommended sequence").

### 2.1 Real authentication
Replace the cookie shim with **Clerk** (the shim was built to mimic Clerk's shape, so this is mostly swapping `src/lib/auth.ts`). Real people get real accounts; add company invite flows.

### 2.2 Real payments — ⚠️ Morocco-specific
**Stripe does not onboard Morocco-based businesses to *receive* payments.** Your realistic options:
- **Invoice / bank transfer** for B2B — very common in Morocco, simplest to start. Companies pay you monthly by virement; you just mark them active.
- **Local card gateways:** CMI (the main Moroccan acquirer), or aggregators like **PayZone**, **Paycec**, **YouCan Pay**.
- The app already prices everything in **MAD** — you only need to swap the *processor* in `src/app/api/checkout/[plan]/route.ts`.

### 2.3 Supply & admin tooling (new build)
The admin can currently *view* the team but not *manage* supply. You'll need screens to:
- Add/onboard real therapists + set their real availability
- Onboard a paying company + invite its employees
- (I can build these — it's the most important feature work for going live.)

### 2.4 The non-software 70% (verify with local professionals)
- **Legal entity:** auto-entrepreneur or SARL — talk to a Moroccan *comptable* (TVA, CNSS).
- **Therapist licensing/vetting:** confirm the rules for *bien-être*/massage practitioners; background-check; contracts; their cut.
- **Insurance:** professional + civil liability for on-site bodywork.
- **Logistics:** therapist↔office matching, travel time, equipment (chairs), no-show/cancellation policy.

> I'm not qualified to give legal/tax/regulatory advice — treat the above as a checklist to verify with a Moroccan accountant and lawyer.

---

## Recommended sequence (don't build everything first)

1. **Deploy the demo** (Phase 0) — unlocks both goals.
2. **Validate:** get **one therapist** + **one company** to agree to a paid pilot. Run it *manually* (book over WhatsApp, take payment by transfer). Use the live app as your pitch.
3. **Only if the pilot works:** invest in Phase 2 (real auth, payment gateway, admin tooling, entity, insurance).

The biggest risk isn't the code — it's whether a Casablanca/Rabat company will pay 6,500 MAD/month. Find that out cheaply *before* building more.

---

## What I (Claude) can do for you next

- Make the app deploy-ready (Postgres config + env setup) and walk you through Vercel click-by-click.
- Swap in real Clerk auth.
- Build the therapist/company management admin screens.
- Generate a one-page pitch/pricing PDF to hand to prospective companies.
- Add a one-click "Try as employee/admin" demo button for the portfolio.
