# Golden Hands Wellness — Design Spec

**Status:** Approved · 2026-05-28
**Type:** High-fidelity prototype (Next.js app, polished UI, seeded local data, mocked external services)
**Tagline:** *Free your mind.*
**Brand positioning:** *Professional massage services delivered directly to you.*

---

## 1. Goal and scope

Build a single, polished Next.js application that demonstrates the full Golden Hands Wellness product end-to-end: a marketing site, an employee dashboard with stress tracking and a 4-step office-massage booking flow, a corporate admin dashboard with wellness analytics, and a mocked AI wellness assistant. The prototype must look and feel production-grade — every screen populated with realistic seeded data, smooth animations, glassmorphism, and full mobile responsiveness — but external services (auth, payments, AI, email) are mocked behind production-shaped interfaces so the codebase can graduate to live integrations without restructuring.

**Out of scope:** real Clerk auth, real Stripe charges, real LLM calls, real email delivery, multi-tenant company onboarding flows beyond the demo seed, internationalization runtime (the structure supports it; strings are English-only).

---

## 2. Brand and design system

### Palette (Celestial Calm + Champagne Gold)

| Token | Hex | Use |
|---|---|---|
| `brand.blue` | `#b6c7f0` | Primary surfaces, hover states, badges |
| `brand.blueInk` | `#7a8fc8` | Hover-darker |
| `brand.lavender` | `#8b7fc4` | Interactive states, charts, links |
| `brand.lavenderInk` | `#6e62a8` | Hover-darker |
| `brand.gold` | `#d4b78a` | Premium accents, logo, highlights |
| `brand.goldInk` | `#b89766` | Hover-darker |
| `brand.ink` | `#2c2a4a` | Primary text, primary buttons |
| `brand.inkSoft` | `#454168` | Secondary text |
| `surface.base` | `#f9faff` | Page background (light) |
| `surface.raised` | `#ffffff` | Card surfaces (light) |
| `surface.sunken` | `#eef2fb` | Input fields, subtle bands (light) |
| `surface.border` | `rgba(44,42,74,0.08)` | Hairline borders |
| `status.success` | `#7fb89c` | Sage — calm "good" |
| `status.warning` | `#e0b86b` | Soft amber |
| `status.danger` | `#d18b8b` | Muted rose |
| `mood.great` | `#7fb89c` | Mood scale |
| `mood.good` | `#a8cdb8` | Mood scale |
| `mood.ok` | `#c5b4ea` | Mood scale |
| `mood.tired` | `#e0b86b` | Mood scale |
| `mood.stressed` | `#d18b8b` | Mood scale |

Dark theme inverts surfaces to `#0f0e1f` / `#1a1830` / `#13122a`, keeps brand hues, reduces shadow opacity to ~30%, raises gold luminance by ~5%.

### Typography

- **Display:** DM Serif Display (headlines only)
- **Sans:** Manrope (body, UI, captions)
- Scale: `display-hero` (clamp 48–88px) · `display-section` (clamp 36–56px) · `display-card` (28px) · `h1`–`h3` (32 / 24 / 18) · `body-lg` (17) · `body` (15) · `body-sm` (13) · `caption` (12, 500 wt, +.02 ls) · `eyebrow` (11, 600 wt, +.15 ls, uppercase)

### Radius, shadow, glass

- Radius scale: 8 / 12 / 16 / 20 / 28 / 36 / 999 (pill)
- Shadow scale: `soft` · `card` · `lift` · `glow-lavender` · `glow-gold` — all use `rgba(44,42,74,*)` rather than pure black
- `.glass` utility: `rgba(255,255,255,0.65)` + 20px backdrop blur + saturate 180% + 50% white border

### Component primitives (shadcn-restyled)

`Button` (primary / secondary / ghost, 3 sizes, 4px hover lift) · `Card` (default + `glass` variant, 2xl radius) · `Input` (sunken bg, lavender focus ring) · `Badge` (pill, brand variants) · `Avatar` (photo or lavender→gold gradient with initials) · `Dialog` / `Sheet` (Radix, blurred ink backdrop, glass content) · `Tabs` (pill with motion sliding indicator) · `Slider` (gradient sage→lavender→rose track for stress) · `DatePicker` (custom, large cells, lavender = available) · `Chart` (Recharts wrapper with brand tokens, rounded bar ends) · `StatCard` (eyebrow + display-card number + delta chip)

### Motion language

```ts
soft: spring(stiffness=280, damping=28, mass=0.7)   // hover, tap
page: spring(stiffness=180, damping=24)              // page entrance
calm: duration=0.8, ease=[0.16, 1, 0.3, 1]           // hero, decorative

stagger: delayChildren=0.05, staggerChildren=0.06
fadeUp:  { y:12, opacity:0 } → { y:0, opacity:1 }
```

Rules: page transitions 200–300ms fade-up; card hover 4px lift + shadow grow; booking wizard step changes use horizontal slide + fade via `AnimatePresence`; decorative hero orbs drift 8–12s loops; respects `prefers-reduced-motion`.

### Iconography and imagery

- Icons: **Lucide**, stroke width 1.5, single family — no mixing
- Therapist avatars: Unsplash people, square crops, warm tones
- Hero "dashboard mockup" peek: composed from real `<Card>` components (stays in-sync with design)
- No stock photography in marketing surfaces — uses gradient meshes and product UI peeks instead

---

## 3. Architecture

Single Next.js 15 App Router application using route groups to separate marketing, auth, employee, and admin shells. One Tailwind config, one Prisma client, one design system. One `npm run dev`, one deploy target.

### Tech stack

- Next.js 15 (App Router) · React 19 · TypeScript
- Tailwind CSS v4 with custom design tokens + CSS variables for theme switching
- shadcn/ui primitives (Radix under the hood), fully restyled to the brand
- Framer Motion for page transitions, hero motion, modal motion, wizard step transitions
- Recharts for analytics charts
- Prisma + SQLite (real schema, real queries, local file `prisma/dev.db`)
- Lucide icons
- Mock Clerk-shaped auth (cookie session via tiny `lib/auth.ts` shim)
- Stripe-lookalike checkout UI (no real payment, 1.5s fake success)

### Route groups

```
app/
├── (marketing)/                      # public site
│   ├── page.tsx                      # /
│   ├── pricing/page.tsx              # /pricing
│   ├── for-companies/page.tsx        # /for-companies
│   ├── for-employees/page.tsx        # /for-employees
│   └── layout.tsx                    # marketing nav + footer
├── (auth)/
│   ├── sign-in/page.tsx              # /sign-in
│   ├── sign-up/page.tsx              # /sign-up
│   ├── onboarding/page.tsx           # /onboarding (4-step wizard)
│   └── layout.tsx                    # split-screen auth shell
├── (employee)/
│   ├── dashboard/page.tsx            # /dashboard
│   ├── book/page.tsx                 # /book (4-step wizard, single page)
│   ├── sessions/page.tsx             # /sessions (upcoming / past tabs)
│   ├── mood/page.tsx                 # /mood
│   ├── assistant/page.tsx            # /assistant
│   ├── therapists/page.tsx           # /therapists (roster, no picker)
│   ├── therapists/[id]/page.tsx      # /therapists/:id (profile)
│   └── layout.tsx                    # employee sidebar + topbar
├── (admin)/
│   ├── admin/page.tsx                # /admin
│   ├── admin/team/page.tsx           # /admin/team
│   ├── admin/burnout/page.tsx        # /admin/burnout
│   ├── admin/reports/page.tsx        # /admin/reports
│   ├── admin/budget/page.tsx         # /admin/budget
│   └── layout.tsx                    # admin sidebar + topbar
├── checkout/[plan]/page.tsx          # /checkout/:plan (Stripe lookalike)
├── api/                              # mock route handlers (see § 6)
├── globals.css                       # theme tokens + base
├── layout.tsx                        # root layout (fonts, providers, theme)
└── middleware.ts                     # auth gate, role redirect
```

### Folder structure outside `/app`

```
components/
├── ui/              # design-system primitives (Button, Card, Input, …)
├── marketing/       # marketing-only components (Hero, PricingCard, FAQ, …)
├── employee/        # employee-only components (StressCard, BookingWizard, MoodChips, …)
├── admin/           # admin-only components (StatCard, BurnoutHeatmap, ReportCard, …)
└── shared/          # cross-shell (Logo, ThemeToggle, RoleSwitcher, Skeleton, …)

lib/
├── auth.ts          # mock Clerk-shaped auth
├── db.ts            # Prisma client singleton
├── api.ts           # typed client-side API helpers
├── mock-ai.ts       # AssistantSuggestion picker
├── format.ts        # MAD currency, dates (en-GB), durations
└── motion.ts        # framer-motion shared presets

prisma/
├── schema.prisma
├── seed.ts
└── dev.db           # gitignored

public/
├── golden-hands-logo.png       # user provides
├── golden-hands-logo-mark.svg  # icon-only mark
└── og.png                      # social share image
```

---

## 4. Data model (Prisma + SQLite)

```prisma
model Company {
  id              String   @id @default(cuid())
  name            String
  logoUrl         String?
  plan            CompanyPlan @default(TEAM)
  monthlyBudgetMad Int     @default(6500)
  officeAddress   String
  employees       User[]
  bookings        Booking[]
  createdAt       DateTime @default(now())
}

model User {
  id            String   @id @default(cuid())
  email         String   @unique
  name          String
  avatarUrl     String?
  role          Role     @default(EMPLOYEE)
  jobTitle      String?
  department    String?
  companyId     String
  company       Company  @relation(fields: [companyId], references: [id])
  stressLevel   Int      @default(3)        // 1-5
  preferences   Json?                       // therapist gender, pressure, notes
  moodEntries   MoodEntry[]
  bookings      Booking[]
  createdAt     DateTime @default(now())
}

model Therapist {
  id              String   @id @default(cuid())
  name            String
  avatarUrl       String
  bio             String
  yearsExperience Int
  rating          Float    @default(4.8)
  reviewCount     Int      @default(0)
  languages       String                    // "FR, AR, EN"
  basedIn         String                    // internal only, never surfaced
  availability    Availability[]
  bookings        Booking[]
  reviews         Review[]
}

model Availability {
  id            String   @id @default(cuid())
  therapistId   String
  therapist     Therapist @relation(fields: [therapistId], references: [id])
  date          DateTime
  slotsJson     String                      // JSON array of "HH:mm" strings
}

model Booking {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  companyId     String
  company       Company  @relation(fields: [companyId], references: [id])
  therapistId   String
  therapist     Therapist @relation(fields: [therapistId], references: [id])
  durationMin   Int                         // 30 or 60
  priceMad      Int                         // 180 or 300
  scheduledAt   DateTime
  status        BookingStatus @default(CONFIRMED)
  notes         String?
  review        Review?
  createdAt     DateTime @default(now())
}

model Review {
  id            String   @id @default(cuid())
  bookingId     String   @unique
  booking       Booking  @relation(fields: [bookingId], references: [id])
  therapistId   String
  therapist     Therapist @relation(fields: [therapistId], references: [id])
  rating        Int                         // 1-5
  comment       String?
  createdAt     DateTime @default(now())
}

model MoodEntry {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  mood          Mood
  stressLevel   Int                         // 1-5
  note          String?
  createdAt     DateTime @default(now())
}

model AssistantSuggestion {
  id            String   @id @default(cuid())
  category      String                      // "breathing" | "stretch" | "booking" | "break"
  trigger       String                      // "high-stress" | "tired" | "midday" | "post-booking"
  title         String
  body          String
  actionLabel   String?
  actionHref    String?
}

model Plan {
  id            String   @id @default(cuid())
  slug          String   @unique
  name          String
  priceMad      Int?
  interval      String?                     // null | "session" | "month"
  features      String                      // newline-separated bullets
  highlighted   Boolean  @default(false)
}

enum Role          { EMPLOYEE  ADMIN }
enum BookingStatus { CONFIRMED COMPLETED CANCELLED }
enum Mood          { GREAT GOOD OK TIRED STRESSED }
enum CompanyPlan   { SOLO TEAM ENTERPRISE }
```

**Notes:**
- `Booking` has no `location` field — every booking is implicitly at the company's office (`Company.officeAddress`).
- `Booking` has no `massageTypeId` — duration and price live directly on the booking. Only two valid combinations: `(30, 180)` and `(60, 300)`.
- `Therapist.basedIn` exists for internal routing logic but is never surfaced in the UI.

---

## 5. Service catalog and pricing (locked)

**Service:** Professional Office Massage (only service offered)

| Duration | Price |
|---|---|
| 30-Minute Session | **180 MAD** |
| 60-Minute Session | **300 MAD** |

**Plans (`Plan` table):**

| Slug | Name | Price | Interval | Highlighted |
|---|---|---|---|---|
| `per-session-30` | 30-Minute Session | 180 MAD | session | no |
| `per-session-60` | 60-Minute Session | 300 MAD | session | no |
| `team` | Team Plan | 6,500 MAD | month | **yes** |
| `enterprise` | Enterprise | (custom) | month | no |

No other plans, tiers, or massage categories anywhere in the product.

---

## 6. Mock services

```
components ─→ /api/* (route handlers) ─→ Prisma ─→ SQLite (./prisma/dev.db)
                                       ↘ mock providers (auth/payments/AI)
```

| Service | Status | Implementation |
|---|---|---|
| Database | Real | Prisma + SQLite, seeded |
| Auth | Mocked, Clerk-shaped | `lib/auth.ts` cookie shim; emails containing `admin` → admin role; any password works |
| Payments | Mocked, Stripe-shaped | `/checkout/[plan]` UI lookalike, 1.5s fake success |
| AI assistant | Mocked | `mock-ai.ts` picks from `AssistantSuggestion` by trigger |
| Email | Mocked | Console.log only |

**Auth flow:**
- `signIn(email, password)` writes a `gh_session` cookie containing `{ userId, role }`
- `currentUser()` reads cookie + DB, returns `User | null`
- `requireUser()` / `requireAdmin()` throw `redirect()` if not authorized
- `middleware.ts` gates `(employee)` and `(admin)` route groups by role
- Cross-role visits auto-redirect (admin visiting `/dashboard` → `/admin`)
- Dev "Switch view" toggle in topbar swaps the cookie's role for demo purposes

**API surface:**

```
GET    /api/therapists                       list with sort=rating
GET    /api/therapists/[id]                  single + reviews
GET    /api/bookings                         current user's bookings
POST   /api/bookings                         create
PATCH  /api/bookings/[id]                    cancel / reschedule
GET    /api/availability/[therapistId]?date= slot grid
GET    /api/mood                             last N entries
POST   /api/mood                             new entry
POST   /api/assistant/suggest                { prompt } → suggestion + reply
GET    /api/admin/analytics                  aggregated stats for charts
GET    /api/admin/burnout                    team stress matrix
GET    /api/admin/reports                    monthly reports list + single
POST   /api/checkout/[plan]                  1.5s delay → success
```

Each handler simulates 120–250ms latency so loading skeletons get to shine. List endpoints respect cursor pagination shape even though demo data fits in one page.

---

## 7. Seed data (`prisma/seed.ts`)

Idempotent — `npm run db:seed` wipes and re-seeds.

- **1 Company** — "Atlas Labs", Casablanca, Team plan, 6,500 MAD/mo, office at "Boulevard Anfa, Casablanca"
- **24 Users** — 1 admin (`amine@atlaslabs.co`), 23 employees with realistic Moroccan names across 3 departments (Engineering, Design, Operations), Unsplash avatars, stress levels weighted 2–4
- **6 Therapists** — Yasmine Bennani, Karim El Idrissi, Salma Tazi, Hicham Ouali, Nour Cherkaoui, Omar Benjelloun — bios in EN, ratings 4.6–4.9, language combos (FR/AR/EN)
- **60 days of Availability** — 4–6 slots per therapist per weekday (no weekends)
- **4 Plans** — as listed in § 5
- **~120 Bookings** — last 60 days, weighted recent. 30/60 min mix. ~80% completed, ~15% upcoming, ~5% cancelled.
- **~90 Reviews** — attached to completed bookings, 4–5 star average with 5 outliers at 3
- **~140 MoodEntries** — distributed across employees over 30 days, realistic patterns (Mondays worse, Fridays better)
- **8 AssistantSuggestions** — pre-written, tagged by trigger

Console output on first dev run:
```
✓ Seed complete. Demo accounts:
   Employee : sara@atlaslabs.co     (pwd: any)
   Admin    : amine@atlaslabs.co    (pwd: any)
```

---

## 8. Pages

### Marketing

**`/` — Landing.** Hero (DM Serif Display headline "Care your team can feel.", subline "Professional massage services delivered directly to you.", two CTAs, tilted dashboard mockup peeking from the right). Trusted-by logo strip. For-employees triple-card section. For-companies split section with animated chart. How-it-works horizontal 4-step. Pricing recap (3 cards). Testimonials carousel. FAQ accordion (8 Qs). Gradient CTA band ("Free your mind, at work."). Footer (links, social, EN/FR language toggle UI only).

**`/pricing` — Pricing.** "Simple, transparent pricing." Three cards: per-session, Team (highlighted with gold ring), Enterprise. Comparison table. 6-question FAQ. CTA band.

**`/for-companies` — B2B sell page.** Hero ("Reduce burnout. Boost retention."), animated stress stats counters, solution sections, ROI calculator widget (employees × retention impact), pricing recap, "Talk to sales" form (mock submit).

**`/for-employees` — Consumer sell page.** Hero ("Relax at work."), 4 benefits with icons, looping demo of the booking flow, employee testimonials, CTA "Ask your HR about Golden Hands."

### Auth

**`/sign-in`, `/sign-up`** — Split layout. Left = form (email + password + Google/Microsoft UI-only buttons). Right = full-bleed gradient + logo + tagline. Gold-accented focus rings. Any credentials work; `admin`-containing emails route to admin role.

**`/onboarding`** — 4-step wizard (same shell as booking wizard). Welcome → About you (job, department, stress slider) → Preferences (therapist gender, pressure, notes) → Done (light confetti, CTA "Open dashboard").

### Employee

**`/dashboard`** — 3-column grid (collapses on mobile). Stress card (spans 2 cols, large number + gradient meter + mood-chip check-in). Quick Book card (gold-accented, shows next available slot, big "Book a Massage" CTA). Upcoming session card (or empty state). 14-day mood trend chart. Wellness streak ring. AI assistant peek (latest suggestion). Recent activity (last 3 sessions).

**`/book`** — Single-page 4-step wizard with `AnimatePresence` slide+fade transitions. URL param `?step=N` keeps back button working. Persistent summary chip on right (desktop) accumulates choices.
1. **Your office** — non-interactive confirmation card showing `Company.officeAddress`. CTA Continue.
2. **How long?** — two large cards: 30 min (180 MAD) / 60 min (300 MAD). CTA Continue.
3. **When?** — calendar showing the next 14 days from today (weekdays only, weekends grayed out) + time-slot grid for the selected day. A slot is shown as available if **at least one** therapist has it open in their `Availability`. Available slots render lavender, taken slots muted-rose. CTA Continue.
4. **Confirm** — summary card (date · time · duration · auto-assigned therapist · office · price). The therapist is selected server-side as the first therapist (highest rating, ties broken by least bookings that week) with the chosen slot available. CTA "Book →" → POST `/api/bookings` → success state with confetti and "View in sessions" link.

**`/sessions`** — Two tabs: Upcoming / Past. Card lists with reschedule/cancel for upcoming, rating row + "Leave a review" CTA for past. Designed empty states.

**`/mood`** — Today's check-in (5 chips: 😄 Great · 🙂 Good · 😐 Ok · 😴 Tired · 😣 Stressed) + optional note. 30-day mood calendar heatmap (mood color scale). Insights section ("You feel best on Tuesdays") derived from mock data.

**`/assistant`** — Chat UI. Pre-populated with 3–4 contextual suggestion cards. Large gold-submit input at bottom. On send → returns one of the `AssistantSuggestion` rows + a generic empathetic reply with 600ms typing indicator.

**`/therapists`** — Grid of 6 therapist cards: avatar, name, rating, years, languages, "Read profile" link. No "Book with" CTA — matches simplified flow.

**`/therapists/[id]`** — Hero (avatar + name + rating), about, languages, specialty chips, review wall (5–8 reviews with avatars, stars, comments).

### Admin

**`/admin`** — Top stat row: Active employees · Sessions this month · Avg stress level · Wellness budget used (gold-tinted). Burnout watch (top 5 elevated-stress employees, anonymized). Engagement area chart (90 days). Top sessions by department (stacked horizontal bar). Recent activity feed.

**`/admin/team`** — Searchable table: avatar, name, department, stress mini-bar, last session, total sessions. Filters: department, stress level, activity. Row click → drawer with employee detail.

**`/admin/burnout`** — Stress heatmap (employees anonymized × 30 days). High-risk callout list with suggested actions. Trend chart.

**`/admin/reports`** — Card list of monthly reports. Latest featured. Each report opens to a long scroll page: Summary · Engagement · Cost breakdown · Recommendations. PDF export button (UI only).

**`/admin/budget`** — Current plan card (Team Plan · 6,500 MAD/month · renews in X days). Sessions usage meter. Mock invoice list (last 6 months). "Upgrade to Enterprise" CTA card with gold accent. Per-session vs plan-included split chart.

### Checkout

**`/checkout/[plan]`** — Stripe lookalike. Two-column: left = plan summary with MAD line items; right = card form (number, expiry, CVC) + country selector + "Pay [amount] MAD" button. Footer with our brand line. On submit → 1.5s fake loading → success screen with confetti and "Go to dashboard."

---

## 9. Cross-cutting design rules

- **Empty states** — every list view has a designed empty state with a soft gradient-orb illustration and a helpful CTA. Never blank.
- **Loading states** — skeletons that match final layout, with a lavender shimmer.
- **Error states** — muted rose, soft icon, "Try again" button. Never red-on-red.
- **Mobile** — every screen mobile-first. Sidebars collapse to bottom-sheet drawer. Booking wizard becomes full-screen flow. Stat grids collapse to single column.
- **Dark mode** — toggle in topbar (sun/moon with crossfade). Surfaces invert. Brand hues unchanged. Shadow opacity drops to ~30%. Gold gets +5% luminance.
- **Accessibility** — focus rings visible everywhere. All interactive elements ≥44px tap target on mobile. `prefers-reduced-motion` honored. Color contrast WCAG AA minimum (palette designed to clear it).
- **Currency** — every price shown as `<number> MAD` (e.g., "180 MAD"). Never `MAD <number>`. Never $ or €.
- **Dates** — en-GB locale (`02 Jun · 14:30`).

---

## 10. Setup and run

```bash
git clone <repo>
cd golden-hands-wellness
npm install
npm run db:setup        # prisma migrate dev + seed
npm run dev             # localhost:3000
```

No external accounts, API keys, environment variables, or services required.

**npm scripts:**
- `dev` — Next.js dev server
- `build` — production build
- `start` — production server
- `db:setup` — migrate + seed
- `db:seed` — re-seed only
- `db:studio` — Prisma Studio
- `lint` — Next.js ESLint
- `typecheck` — tsc --noEmit

---

## 11. Wording lock-in

| Use | Phrase |
|---|---|
| Primary CTA | **Book a Massage** |
| Tagline | **Free your mind.** |
| Brand positioning subline | **Professional massage services delivered directly to you.** |
| Hero headline | **Care your team can feel.** |
| Short service | **30-Minute Session** / **60-Minute Session** |
| Long service | **Professional Office Massage** |
| Booking flow step 1 | **Your office** |
| Booking flow step 2 | **How long?** |
| Booking flow step 3 | **When?** |
| Booking flow step 4 | **Confirm** |
| Pricing one-liner | **180 MAD for 30 min · 300 MAD for 60 min** |
| Empty sessions | **You haven't booked a massage yet.** |
| Empty bookings (admin) | **No sessions booked yet this period.** |

**Forbidden vocabulary** (never appears in any screen, route, copy, or alt text):
- "wellness center", "spa", "centre", "physical location"
- "Swedish", "deep tissue", "premium relaxation", "shiatsu", "hot stone", "aromatherapy"
- "at home", "home visit", "at your place"
- "find a therapist near you"
- "massage type", "choose your massage"

---

## 12. Out-of-scope (acknowledged)

The following are deliberately not built in the prototype but the architecture supports adding them later without restructuring:

- Real Clerk integration (swap `lib/auth.ts`)
- Real Stripe Checkout (swap `/checkout/[plan]` action)
- Real LLM-backed assistant (swap `lib/mock-ai.ts`)
- Multi-company / multi-tenant onboarding
- Multi-office support (data model ready; UI is single-office)
- Real-time updates (websockets, server-sent events)
- i18n runtime (FR/AR translations) — string structure is ready
- Mobile native apps (the responsive web covers the demo)

---

## 13. Acceptance criteria

A passing prototype, after a fresh clone + `npm install` + `npm run db:setup` + `npm run dev`:

1. Loads `localhost:3000` to a polished, fully-populated landing page with hero motion, scroll behavior, all 10 sections rendered.
2. `/pricing` renders three cards (per-session, team highlighted with gold ring, enterprise) and a comparison table.
3. Sign-in with `sara@atlaslabs.co` (any password) lands on `/dashboard` with all cards populated from seed data (stress card, quick book, mood chart, streak, AI peek, recent activity).
4. `/book` completes end-to-end in 4 steps and creates a real DB row visible immediately in `/sessions`.
5. Sign-out and sign-in with `amine@atlaslabs.co` lands on `/admin` with all stats, charts, burnout watch, activity feed populated.
6. Every admin sub-page (`/admin/team`, `/admin/burnout`, `/admin/reports`, `/admin/budget`) renders with seeded data and looks production-grade.
7. Dark mode toggle works site-wide with no visual regressions.
8. Mobile viewport (375px width) renders every page without horizontal scroll; booking wizard is full-screen; sidebars are bottom-sheet drawers.
9. The strings in § 11 appear verbatim where specified. None of the forbidden vocabulary appears anywhere.
10. No external API keys or environment variables required to run.
