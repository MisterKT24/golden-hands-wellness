# Phase 2 — Employee Shell, Mood, Sessions, Therapists, Dashboard

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Phase 1 placeholder employee shell with a fully populated employee experience: real sidebar + topbar, a polished dashboard (stress card, quick book, upcoming session, mood trend, wellness streak, AI assistant peek, recent activity), a mood-tracking page (daily check-in + 30-day heatmap + insights), a sessions list (upcoming / past tabs), a therapist roster + profile pages, and an `/assistant` placeholder (real chat ships in Phase 5). Every screen pulls real data from the Prisma DB seeded in Phase 1.

**Architecture:** Async server components for data-heavy screens, with thin `"use client"` islands for interactivity (mood check-in chips, sessions tab switcher, stress slider). Mock API route handlers under `/api/mood`, `/api/sessions`, `/api/therapists` so the frontend code is production-shaped — components call `fetch("/api/mood")` rather than reaching into Prisma directly, except where server components read for the initial render. Mock latency (120–250 ms) on each route so loading skeletons get to shine. Mood "insights" are derived in `lib/insights.ts` (pure functions, fully tested).

**Tech Stack:** Already installed in Phase 1 — Next.js 16, React 19, Tailwind v4, Framer Motion, Prisma, SQLite, shadcn-style primitives, Lucide. Phase 2 adds **Recharts** usage (already in `package.json`) for the mood-trend line chart on the dashboard.

**Spec:** `docs/superpowers/specs/2026-05-28-golden-hands-wellness-design.md` (sections §3 Architecture · §4 Data model · §6 Mock services · §8 Employee pages · §9 Cross-cutting design rules · §11 Wording lock-in)

**Phase scope:**
- Employee shell (sidebar + topbar) replacing the Phase 1 placeholder
- `/dashboard` — full 3-column grid (collapses on mobile)
- `/mood` — daily check-in + 30-day heatmap + insights
- `/sessions` — upcoming / past tabs with reschedule / cancel UI (cancel is real, reschedule routes to `/book` placeholder)
- `/therapists` — read-only roster + per-therapist profile pages
- `/assistant` — placeholder page (chat UI ships in Phase 5; the dashboard's assistant peek card links here)
- `Skeleton` primitive + mock-latency helper
- API route handlers: `/api/mood` (GET, POST), `/api/sessions` (GET, PATCH for cancel), `/api/therapists` (GET list + GET single)
- `lib/insights.ts` — mood pattern derivation (e.g. "You feel best on Tuesdays")
- ~24 tests across new logic (route handlers, insights)

**Out of phase scope:**
- Booking wizard (`/book`) — Phase 3
- Admin shell, analytics, team, burnout, reports, budget — Phase 4
- Real AI assistant chat — Phase 5
- Checkout — Phase 5
- Mobile bottom-sheet drawer for sidebar — Phase 5 polish (Phase 2 hides the sidebar on small screens; topbar shows a placeholder hamburger that opens a basic Sheet)

---

## File structure created or modified in this phase

```
golden-hands-wellness/
├── prisma/
│   └── seed.ts                             # MODIFY — bump booking volume slightly if needed
│
├── src/
│   ├── app/
│   │   ├── (employee)/
│   │   │   ├── layout.tsx                  # REPLACE Phase 1 placeholder
│   │   │   ├── dashboard/page.tsx          # REPLACE Phase 1 placeholder
│   │   │   ├── mood/page.tsx               # NEW
│   │   │   ├── sessions/page.tsx           # NEW
│   │   │   ├── therapists/page.tsx         # NEW
│   │   │   ├── therapists/[id]/page.tsx    # NEW
│   │   │   └── assistant/page.tsx          # NEW (placeholder)
│   │   └── api/
│   │       ├── mood/route.ts               # NEW — GET, POST
│   │       ├── sessions/route.ts           # NEW — GET
│   │       ├── sessions/[id]/route.ts      # NEW — PATCH (cancel)
│   │       └── therapists/
│   │           ├── route.ts                # NEW — GET list
│   │           └── [id]/route.ts           # NEW — GET single
│   │
│   ├── components/
│   │   ├── employee/
│   │   │   ├── employee-sidebar.tsx
│   │   │   ├── employee-topbar.tsx
│   │   │   ├── stress-card.tsx
│   │   │   ├── stress-meter.tsx
│   │   │   ├── quick-book-card.tsx
│   │   │   ├── upcoming-session-card.tsx
│   │   │   ├── mood-trend-card.tsx
│   │   │   ├── wellness-streak-card.tsx
│   │   │   ├── assistant-peek-card.tsx
│   │   │   ├── recent-activity-card.tsx
│   │   │   ├── mood-check-in.tsx
│   │   │   ├── mood-heatmap.tsx
│   │   │   ├── session-list.tsx
│   │   │   └── therapist-card.tsx
│   │   └── ui/
│   │       └── skeleton.tsx                # NEW
│   │
│   └── lib/
│       ├── insights.ts                     # NEW
│       ├── latency.ts                      # NEW — mock 120-250ms delay
│       └── api-client.ts                   # NEW — typed fetch helpers used by client islands
│
└── tests/
    ├── insights.test.ts
    ├── api-mood.test.ts
    ├── api-sessions.test.ts
    └── api-therapists.test.ts
```

---

## Task 1 — `Skeleton` primitive + mock-latency helper + api-client helpers

**Files:**
- Create: `src/components/ui/skeleton.tsx`
- Create: `src/lib/latency.ts`
- Create: `src/lib/api-client.ts`

- [ ] **Step 1: Create `src/components/ui/skeleton.tsx`**

```tsx
import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-gradient-to-r from-surface-sunken via-surface-raised to-surface-sunken bg-[length:200%_100%] animate-shimmer",
        className,
      )}
    />
  );
}
```

- [ ] **Step 2: Create `src/lib/latency.ts`**

```ts
/**
 * Simulate realistic 120-250 ms backend latency so loading skeletons render.
 * Only delays in development (`process.env.NODE_ENV !== "production"`).
 */
export async function mockLatency(): Promise<void> {
  if (process.env.NODE_ENV === "production") return;
  const ms = 120 + Math.floor(Math.random() * 130);
  await new Promise(r => setTimeout(r, ms));
}
```

- [ ] **Step 3: Create `src/lib/api-client.ts`**

```ts
// Client-side typed helpers — components call these from "use client" islands.
// Server components read from Prisma directly via @/lib/db.

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? `POST ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? `PATCH ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}
```

- [ ] **Step 4: Typecheck**

```bash
npx tsc --noEmit
```

Expected: zero errors.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(ui+lib): Skeleton primitive, mock-latency helper, typed API client"
```

---

## Task 2 — Employee sidebar component

**Files:**
- Create: `src/components/employee/employee-sidebar.tsx`

- [ ] **Step 1: Create `src/components/employee/employee-sidebar.tsx`**

```tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calendar, Heart, ListChecks, Sparkles, Users } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/cn";

const links = [
  { href: "/dashboard",  label: "Home",       icon: Home },
  { href: "/book",       label: "Book",       icon: Calendar },
  { href: "/mood",       label: "Mood",       icon: Heart },
  { href: "/sessions",   label: "Sessions",   icon: ListChecks },
  { href: "/assistant",  label: "Assistant",  icon: Sparkles },
  { href: "/therapists", label: "Therapists", icon: Users },
];

export function EmployeeSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col px-6 py-8 border-r border-surface-border bg-surface-raised">
      <Logo className="mb-12" />
      <nav className="flex flex-col gap-1">
        {links.map(l => {
          const active = pathname === l.href || pathname?.startsWith(l.href + "/");
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-2xl text-sm font-medium transition",
                active
                  ? "bg-brand-lavender/15 text-brand-lavender-ink"
                  : "text-brand-ink-soft hover:bg-surface-sunken hover:text-brand-ink",
              )}
            >
              <l.icon className="h-4 w-4" strokeWidth={1.5} />
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-3xl p-5 bg-gradient-to-br from-brand-lavender/15 to-brand-gold/10 border border-brand-gold/20">
        <p className="text-eyebrow text-brand-gold-ink mb-2">Quick book</p>
        <p className="text-sm text-brand-ink leading-snug mb-3">Feeling tense? A 30-minute reset can change your afternoon.</p>
        <Link
          href="/book"
          className="inline-flex items-center justify-center w-full h-9 rounded-full bg-brand-ink text-white text-sm font-medium hover:shadow-lift transition"
        >
          Book a Massage
        </Link>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): sidebar with role nav + quick-book CTA"
```

---

## Task 3 — Employee topbar component

**Files:**
- Create: `src/components/employee/employee-topbar.tsx`

- [ ] **Step 1: Create `src/components/employee/employee-topbar.tsx`**

```tsx
import Link from "next/link";
import { Menu, LogOut } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Logo } from "@/components/shared/logo";
import { currentUser } from "@/lib/auth";

export async function EmployeeTopbar() {
  const user = await currentUser();
  const firstName = user?.name?.split(" ")[0] ?? "there";
  return (
    <header className="sticky top-0 z-30 glass border-b border-surface-border">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4">
        <div className="flex items-center gap-4">
          {/* Mobile-only menu + logo */}
          <button
            type="button"
            className="lg:hidden h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <Logo className="lg:hidden" withWordmark={false} />
          <div className="hidden lg:block">
            <p className="text-eyebrow text-brand-ink-soft">Good day</p>
            <p className="font-display text-xl text-brand-ink leading-tight">Hi, {firstName}.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <form action="/api/auth/sign-out" method="POST" className="hidden sm:block">
            <Button type="submit" variant="ghost" size="sm" className="gap-2">
              <LogOut className="h-4 w-4" strokeWidth={1.5} /> Sign out
            </Button>
          </form>
          <Link href="/dashboard" className="contents" aria-label="Open profile">
            <Avatar src={user?.avatarUrl ?? null} name={user?.name ?? "You"} size={36} />
          </Link>
        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): topbar with greeting, theme toggle, sign-out, avatar"
```

---

## Task 4 — Replace the employee layout (Phase 1 placeholder → real shell)

**Files:**
- Modify: `src/app/(employee)/layout.tsx`

- [ ] **Step 1: Replace `src/app/(employee)/layout.tsx`**

```tsx
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { EmployeeSidebar } from "@/components/employee/employee-sidebar";
import { EmployeeTopbar } from "@/components/employee/employee-topbar";

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === "ADMIN") redirect("/admin");
  return (
    <div className="min-h-screen flex bg-surface-base">
      <EmployeeSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <EmployeeTopbar />
        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```

Expected: zero errors. (The placeholder dashboard page from Phase 1 still works since `<EmployeeLayout>` now wraps it.)

- [ ] **Step 3: Sanity-check the layout renders by curl**

```bash
nohup npm run dev > .dev.log 2>&1 &
DEV_PID=$!
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do
  if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ | grep -q 200; then break; fi
  sleep 1
done
sleep 2

# Sign in as Sara
COOKIE=$(mktemp)
curl -s -c "$COOKIE" -X POST http://localhost:3000/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{"email":"sara@atlaslabs.co","password":"demo"}' > /dev/null

# Hit /dashboard — should now include the sidebar nav links and "Hi, Sara."
curl -s -b "$COOKIE" http://localhost:3000/dashboard | grep -c "Sessions"
# expect: >= 1 (sidebar has a "Sessions" link)
curl -s -b "$COOKIE" http://localhost:3000/dashboard | grep -c "Hi, Sara"
# expect: >= 1 (topbar greeting)

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE"
```

Expected: both counts >= 1.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(employee): replace placeholder layout with sidebar+topbar shell"
```

---

## Task 5 — `/api/sessions` route handler with tests

**Files:**
- Create: `src/app/api/sessions/route.ts`
- Create: `src/app/api/sessions/[id]/route.ts`
- Create: `tests/api-sessions.test.ts`

- [ ] **Step 1: Write the failing test at `tests/api-sessions.test.ts`**

```ts
import { describe, it, expect, beforeAll } from "vitest";
import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { GET } from "@/app/api/sessions/route";
import { PATCH } from "@/app/api/sessions/[id]/route";

let userId: string;
let upcomingBookingId: string;

beforeAll(async () => {
  await runSeed();
  const user = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  userId = user!.id;
  const upcoming = await prisma.booking.findFirst({
    where: { userId, status: "CONFIRMED", scheduledAt: { gt: new Date() } },
  });
  upcomingBookingId = upcoming?.id ?? "";
});

function reqWithCookie(url: string, init?: RequestInit) {
  return new Request(url, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      cookie: `gh_session=${encodeURIComponent(JSON.stringify({ userId, role: "EMPLOYEE" }))}`,
    },
  });
}

describe("GET /api/sessions", () => {
  it("returns the signed-in user's bookings grouped into upcoming and past", async () => {
    const res = await GET(reqWithCookie("http://localhost/api/sessions"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(data.upcoming)).toBe(true);
    expect(Array.isArray(data.past)).toBe(true);
    expect(data.upcoming.length + data.past.length).toBeGreaterThan(0);
    // Every booking should be Sara's
    for (const b of [...data.upcoming, ...data.past]) {
      expect(b.userId).toBe(userId);
    }
  });

  it("returns 401 with no cookie", async () => {
    const res = await GET(new Request("http://localhost/api/sessions"));
    expect(res.status).toBe(401);
  });
});

describe("PATCH /api/sessions/[id]", () => {
  it("cancels a confirmed booking the user owns", async () => {
    if (!upcomingBookingId) {
      // No upcoming booking in seed — test is informational only.
      return;
    }
    const res = await PATCH(
      reqWithCookie(`http://localhost/api/sessions/${upcomingBookingId}`, {
        method: "PATCH",
        body: JSON.stringify({ action: "cancel" }),
      }),
      { params: Promise.resolve({ id: upcomingBookingId }) },
    );
    expect(res.status).toBe(200);
    const fresh = await prisma.booking.findUnique({ where: { id: upcomingBookingId } });
    expect(fresh?.status).toBe("CANCELLED");
  });

  it("returns 403 when cancelling another user's booking", async () => {
    const someoneElse = await prisma.booking.findFirst({
      where: { userId: { not: userId } },
    });
    if (!someoneElse) return;
    const res = await PATCH(
      reqWithCookie(`http://localhost/api/sessions/${someoneElse.id}`, {
        method: "PATCH",
        body: JSON.stringify({ action: "cancel" }),
      }),
      { params: Promise.resolve({ id: someoneElse.id }) },
    );
    expect(res.status).toBe(403);
  });
});
```

- [ ] **Step 2: Run, confirm failure**

```bash
npm test -- api-sessions
```
Expected: FAIL — modules not found.

- [ ] **Step 3: Create `src/app/api/sessions/route.ts`**

```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";

export async function GET(_req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const bookings = await prisma.booking.findMany({
    where: { userId: session.userId },
    orderBy: { scheduledAt: "desc" },
    include: { therapist: { select: { id: true, name: true, avatarUrl: true, rating: true } } },
  });

  const now = new Date();
  const upcoming = bookings
    .filter(b => b.status === "CONFIRMED" && b.scheduledAt > now)
    .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  const past = bookings.filter(b => !(b.status === "CONFIRMED" && b.scheduledAt > now));

  return NextResponse.json({ upcoming, past });
}
```

- [ ] **Step 4: Create `src/app/api/sessions/[id]/route.ts`**

```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";

const schema = z.object({ action: z.literal("cancel") });

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (booking.userId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (booking.status === "CANCELLED") {
    return NextResponse.json({ ok: true, booking });
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: { status: "CANCELLED" },
  });
  return NextResponse.json({ ok: true, booking: updated });
}
```

- [ ] **Step 5: Run tests, confirm pass**

```bash
npm test -- api-sessions
```
Expected: PASS — all 4 cases (one case is a no-op if seed has no upcoming for Sara, that's acceptable).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(api): /api/sessions GET + cancel (PATCH) with tests"
```

---

## Task 6 — `/api/mood` route handler with tests

**Files:**
- Create: `src/app/api/mood/route.ts`
- Create: `tests/api-mood.test.ts`

- [ ] **Step 1: Write failing test at `tests/api-mood.test.ts`**

```ts
import { describe, it, expect, beforeAll } from "vitest";
import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { GET, POST } from "@/app/api/mood/route";

let userId: string;

beforeAll(async () => {
  await runSeed();
  const user = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  userId = user!.id;
});

function reqWithCookie(url: string, init?: RequestInit) {
  return new Request(url, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      cookie: `gh_session=${encodeURIComponent(JSON.stringify({ userId, role: "EMPLOYEE" }))}`,
    },
  });
}

describe("GET /api/mood", () => {
  it("returns the signed-in user's recent mood entries", async () => {
    const res = await GET(reqWithCookie("http://localhost/api/mood?days=30"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(data.entries)).toBe(true);
    for (const e of data.entries) expect(e.userId).toBe(userId);
  });

  it("rejects unauthenticated requests", async () => {
    const res = await GET(new Request("http://localhost/api/mood"));
    expect(res.status).toBe(401);
  });
});

describe("POST /api/mood", () => {
  it("creates a mood entry for the signed-in user", async () => {
    const before = await prisma.moodEntry.count({ where: { userId } });
    const res = await POST(
      reqWithCookie("http://localhost/api/mood", {
        method: "POST",
        body: JSON.stringify({ mood: "GOOD", stressLevel: 2, note: "Productive morning." }),
      }),
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.entry.mood).toBe("GOOD");
    expect(data.entry.userId).toBe(userId);
    const after = await prisma.moodEntry.count({ where: { userId } });
    expect(after).toBe(before + 1);
  });

  it("rejects invalid moods", async () => {
    const res = await POST(
      reqWithCookie("http://localhost/api/mood", {
        method: "POST",
        body: JSON.stringify({ mood: "EUPHORIC", stressLevel: 1 }),
      }),
    );
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 2: Run, confirm failure**

```bash
npm test -- api-mood
```

- [ ] **Step 3: Create `src/app/api/mood/route.ts`**

```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";

const moodValues = ["GREAT", "GOOD", "OK", "TIRED", "STRESSED"] as const;
const postSchema = z.object({
  mood: z.enum(moodValues),
  stressLevel: z.number().int().min(1).max(5),
  note: z.string().max(280).optional(),
});

export async function GET(req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const days = Math.max(1, Math.min(90, parseInt(url.searchParams.get("days") ?? "30", 10) || 30));
  const since = new Date();
  since.setDate(since.getDate() - days);

  const entries = await prisma.moodEntry.findMany({
    where: { userId: session.userId, createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ entries });
}

export async function POST(req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const entry = await prisma.moodEntry.create({
    data: {
      userId: session.userId,
      mood: parsed.data.mood,
      stressLevel: parsed.data.stressLevel,
      note: parsed.data.note,
    },
  });

  // Also update the user's current stressLevel for the dashboard summary.
  await prisma.user.update({
    where: { id: session.userId },
    data: { stressLevel: parsed.data.stressLevel },
  });

  return NextResponse.json({ entry });
}
```

- [ ] **Step 4: Run tests, confirm pass, commit**

```bash
npm test -- api-mood
git add -A
git commit -m "feat(api): /api/mood GET + POST with tests"
```

---

## Task 7 — `/api/therapists` list + single with tests

**Files:**
- Create: `src/app/api/therapists/route.ts`
- Create: `src/app/api/therapists/[id]/route.ts`
- Create: `tests/api-therapists.test.ts`

- [ ] **Step 1: Failing test at `tests/api-therapists.test.ts`**

```ts
import { describe, it, expect, beforeAll } from "vitest";
import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { GET as GET_LIST } from "@/app/api/therapists/route";
import { GET as GET_ONE } from "@/app/api/therapists/[id]/route";

let firstId: string;

beforeAll(async () => {
  await runSeed();
  const t = await prisma.therapist.findFirst({ orderBy: { rating: "desc" } });
  firstId = t!.id;
});

describe("GET /api/therapists", () => {
  it("returns 6 therapists sorted by rating desc by default", async () => {
    const res = await GET_LIST(new Request("http://localhost/api/therapists"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.therapists.length).toBe(6);
    const ratings = data.therapists.map((t: { rating: number }) => t.rating);
    const sorted = [...ratings].sort((a, b) => b - a);
    expect(ratings).toEqual(sorted);
  });
});

describe("GET /api/therapists/[id]", () => {
  it("returns the therapist with their reviews", async () => {
    const res = await GET_ONE(
      new Request(`http://localhost/api/therapists/${firstId}`),
      { params: Promise.resolve({ id: firstId }) },
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.therapist.id).toBe(firstId);
    expect(Array.isArray(data.reviews)).toBe(true);
  });

  it("returns 404 for unknown therapist", async () => {
    const res = await GET_ONE(
      new Request("http://localhost/api/therapists/does-not-exist"),
      { params: Promise.resolve({ id: "does-not-exist" }) },
    );
    expect(res.status).toBe(404);
  });
});
```

- [ ] **Step 2: Confirm failure**

```bash
npm test -- api-therapists
```

- [ ] **Step 3: Create `src/app/api/therapists/route.ts`**

```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { mockLatency } from "@/lib/latency";

export async function GET(_req: Request) {
  await mockLatency();
  const therapists = await prisma.therapist.findMany({
    orderBy: [{ rating: "desc" }, { reviewCount: "desc" }],
  });
  return NextResponse.json({ therapists });
}
```

- [ ] **Step 4: Create `src/app/api/therapists/[id]/route.ts`**

```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { mockLatency } from "@/lib/latency";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await mockLatency();
  const { id } = await params;
  const therapist = await prisma.therapist.findUnique({ where: { id } });
  if (!therapist) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const reviews = await prisma.review.findMany({
    where: { therapistId: id },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  return NextResponse.json({ therapist, reviews });
}
```

- [ ] **Step 5: Confirm pass, commit**

```bash
npm test -- api-therapists
git add -A
git commit -m "feat(api): /api/therapists list + single with tests"
```

---

## Task 8 — `lib/insights.ts` mood pattern derivation with tests

**Files:**
- Create: `src/lib/insights.ts`
- Create: `tests/insights.test.ts`

- [ ] **Step 1: Failing test at `tests/insights.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { bestDayOfWeek, currentStreakDays, averageStress } from "@/lib/insights";

type Entry = { mood: string; stressLevel: number; createdAt: Date };

function mk(daysAgo: number, mood: string, stressLevel: number): Entry {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return { mood, stressLevel, createdAt: d };
}

describe("bestDayOfWeek", () => {
  it("returns the weekday name with the lowest average stress", () => {
    const entries = [
      mk(7, "GREAT", 1), mk(14, "GREAT", 1),     // 7 and 14 days ago: same weekday as today-7
      mk(6, "STRESSED", 5), mk(13, "STRESSED", 5), // worse on a different weekday
    ];
    expect(bestDayOfWeek(entries)).toMatch(/^[A-Z][a-z]+$/);
  });

  it("returns null when no entries", () => {
    expect(bestDayOfWeek([])).toBeNull();
  });
});

describe("currentStreakDays", () => {
  it("counts consecutive days with at least one entry, ending today or yesterday", () => {
    const entries = [mk(0, "GOOD", 2), mk(1, "OK", 3), mk(2, "GOOD", 2)];
    expect(currentStreakDays(entries)).toBe(3);
  });
  it("returns 0 with no entries", () => {
    expect(currentStreakDays([])).toBe(0);
  });
  it("ends the streak when there is a gap", () => {
    const entries = [mk(0, "GOOD", 2), mk(1, "OK", 3), mk(3, "GOOD", 2)];
    expect(currentStreakDays(entries)).toBe(2);
  });
});

describe("averageStress", () => {
  it("returns rounded-to-1-decimal mean", () => {
    const entries = [mk(0, "GOOD", 2), mk(1, "OK", 3), mk(2, "TIRED", 4)];
    expect(averageStress(entries)).toBe(3);
  });
  it("returns null with no entries", () => {
    expect(averageStress([])).toBeNull();
  });
});
```

- [ ] **Step 2: Confirm failure**

```bash
npm test -- insights
```

- [ ] **Step 3: Create `src/lib/insights.ts`**

```ts
export type InsightEntry = {
  mood: string;
  stressLevel: number;
  createdAt: Date | string;
};

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function toDate(d: Date | string): Date {
  return d instanceof Date ? d : new Date(d);
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function bestDayOfWeek(entries: InsightEntry[]): string | null {
  if (entries.length === 0) return null;
  const sums = new Array(7).fill(0);
  const counts = new Array(7).fill(0);
  for (const e of entries) {
    const wd = toDate(e.createdAt).getDay();
    sums[wd] += e.stressLevel;
    counts[wd] += 1;
  }
  let bestIdx = -1;
  let bestAvg = Infinity;
  for (let i = 0; i < 7; i++) {
    if (counts[i] === 0) continue;
    const avg = sums[i] / counts[i];
    if (avg < bestAvg) { bestAvg = avg; bestIdx = i; }
  }
  return bestIdx === -1 ? null : WEEKDAYS[bestIdx];
}

export function averageStress(entries: InsightEntry[]): number | null {
  if (entries.length === 0) return null;
  const total = entries.reduce((a, e) => a + e.stressLevel, 0);
  return Math.round((total / entries.length) * 10) / 10;
}

export function currentStreakDays(entries: InsightEntry[]): number {
  if (entries.length === 0) return 0;
  const days = new Set(entries.map(e => startOfDay(toDate(e.createdAt)).getTime()));
  let streak = 0;
  const today = startOfDay(new Date());
  // Allow the streak to anchor on today OR yesterday (user might not have logged yet today).
  const cursor = new Date(today);
  if (!days.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 1);
  while (days.has(cursor.getTime())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
```

- [ ] **Step 4: Confirm pass, commit**

```bash
npm test -- insights
git add -A
git commit -m "feat(lib): mood insights derivation (best day, streak, average) with tests"
```

---

## Task 9 — Mood check-in component + mood heatmap component

**Files:**
- Create: `src/components/employee/mood-check-in.tsx`
- Create: `src/components/employee/mood-heatmap.tsx`

- [ ] **Step 1: Create `src/components/employee/mood-check-in.tsx`**

```tsx
"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiPost } from "@/lib/api-client";
import { cn } from "@/lib/cn";

const CHIPS = [
  { mood: "GREAT",    emoji: "😄", label: "Great",    stress: 1, ring: "ring-mood-great" },
  { mood: "GOOD",     emoji: "🙂", label: "Good",     stress: 2, ring: "ring-mood-good" },
  { mood: "OK",       emoji: "😐", label: "Ok",       stress: 3, ring: "ring-mood-ok" },
  { mood: "TIRED",    emoji: "😴", label: "Tired",    stress: 4, ring: "ring-mood-tired" },
  { mood: "STRESSED", emoji: "😣", label: "Stressed", stress: 5, ring: "ring-mood-stressed" },
] as const;

export function MoodCheckIn() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [picked, setPicked] = useState<typeof CHIPS[number] | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function save() {
    if (!picked) return;
    setSubmitting(true);
    try {
      await apiPost("/api/mood", { mood: picked.mood, stressLevel: picked.stress, note });
      setPicked(null); setNote("");
      startTransition(() => router.refresh());
    } finally { setSubmitting(false); }
  }

  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft mb-3">How are you feeling?</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {CHIPS.map(c => (
          <button
            key={c.mood}
            type="button"
            onClick={() => setPicked(c)}
            className={cn(
              "h-12 px-4 rounded-full flex items-center gap-2 text-sm font-medium transition border",
              picked?.mood === c.mood
                ? `${c.ring} ring-2 ring-offset-2 ring-offset-surface-raised border-transparent bg-surface-sunken`
                : "border-surface-border hover:bg-surface-sunken/60",
            )}
            aria-pressed={picked?.mood === c.mood}
          >
            <span className="text-lg">{c.emoji}</span> {c.label}
          </button>
        ))}
      </div>
      {picked && (
        <div className="space-y-3">
          <Input
            placeholder="Add a note (optional)"
            value={note}
            onChange={e => setNote(e.target.value)}
            maxLength={280}
          />
          <Button onClick={save} disabled={submitting || pending} className="w-full">
            {submitting ? "Saving..." : `Save — ${picked.label}`}
          </Button>
        </div>
      )}
    </Card>
  );
}
```

- [ ] **Step 2: Create `src/components/employee/mood-heatmap.tsx`**

```tsx
import type { MoodEntry } from "@prisma/client";
import { cn } from "@/lib/cn";

const MOOD_COLORS: Record<string, string> = {
  GREAT:    "bg-mood-great",
  GOOD:     "bg-mood-good",
  OK:       "bg-mood-ok",
  TIRED:    "bg-mood-tired",
  STRESSED: "bg-mood-stressed",
};

export function MoodHeatmap({ entries, days = 30 }: { entries: MoodEntry[]; days?: number }) {
  // bucket entries by ISO day (YYYY-MM-DD)
  const byDay = new Map<string, MoodEntry>();
  for (const e of entries) {
    const key = new Date(e.createdAt).toISOString().slice(0, 10);
    // keep most recent per day
    const existing = byDay.get(key);
    if (!existing || new Date(e.createdAt) > new Date(existing.createdAt)) byDay.set(key, e);
  }

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const cells: Array<{ key: string; entry?: MoodEntry; weekday: number }> = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    cells.push({ key, entry: byDay.get(key), weekday: d.getDay() });
  }

  return (
    <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] sm:grid-cols-[repeat(30,minmax(0,1fr))] gap-1.5">
      {cells.map(c => (
        <div
          key={c.key}
          title={c.entry ? `${c.key} — ${c.entry.mood}` : `${c.key} — no entry`}
          className={cn(
            "aspect-square rounded-md",
            c.entry ? MOOD_COLORS[c.entry.mood] : "bg-surface-sunken",
          )}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): mood check-in chips + 30-day heatmap"
```

---

## Task 10 — `/mood` page

**Files:**
- Create: `src/app/(employee)/mood/page.tsx`

- [ ] **Step 1: Create `src/app/(employee)/mood/page.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MoodCheckIn } from "@/components/employee/mood-check-in";
import { MoodHeatmap } from "@/components/employee/mood-heatmap";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { bestDayOfWeek, averageStress, currentStreakDays } from "@/lib/insights";

export const metadata = { title: "Mood — Golden Hands" };

export default async function MoodPage() {
  const user = await requireUser();
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const entries = await prisma.moodEntry.findMany({
    where: { userId: user.id, createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
  });

  const best = bestDayOfWeek(entries);
  const avg = averageStress(entries);
  const streak = currentStreakDays(entries);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Mood</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">How are you, today?</h1>
        <p className="mt-3 text-brand-ink-soft">A daily check-in is the smallest habit with the biggest payoff. We'll surface patterns over time — privately.</p>
      </div>

      <MoodCheckIn />

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Last 30 days</p>
            <h2 className="font-display text-2xl text-brand-ink mt-1">Your mood map</h2>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] text-brand-ink-soft">
            {["mood-great","mood-good","mood-ok","mood-tired","mood-stressed"].map((c, i) => (
              <span key={c} className="inline-flex items-center gap-1.5">
                <span className={`h-3 w-3 rounded-sm bg-${c}`} />
                {["Great","Good","Ok","Tired","Stressed"][i]}
              </span>
            ))}
          </div>
        </div>
        <MoodHeatmap entries={entries} />
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-6">
          <p className="text-eyebrow text-brand-ink-soft">Best weekday</p>
          <p className="font-display text-3xl text-brand-ink mt-2">{best ?? "—"}</p>
          <p className="text-sm text-brand-ink-soft mt-2">Based on your last 30 days.</p>
        </Card>
        <Card className="p-6">
          <p className="text-eyebrow text-brand-ink-soft">Average stress</p>
          <p className="font-display text-3xl text-brand-ink mt-2">{avg ?? "—"}<span className="text-base text-brand-ink-soft">/5</span></p>
          <p className="text-sm text-brand-ink-soft mt-2">Lower is calmer.</p>
        </Card>
        <Card className="p-6">
          <p className="text-eyebrow text-brand-ink-soft">Check-in streak</p>
          <p className="font-display text-3xl text-brand-ink mt-2">{streak} {streak === 1 ? "day" : "days"}</p>
          <Badge variant="success" className="mt-2">Keep it going</Badge>
        </Card>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck, build sanity check, commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): /mood page with check-in, heatmap, insights"
```

---

## Task 11 — `SessionList` component + `/sessions` page

**Files:**
- Create: `src/components/employee/session-list.tsx`
- Create: `src/app/(employee)/sessions/page.tsx`

- [ ] **Step 1: Create `src/components/employee/session-list.tsx`**

```tsx
"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarClock, MapPin, Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiPatch } from "@/lib/api-client";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

export type SessionRow = {
  id: string;
  scheduledAt: string;
  durationMin: number;
  priceMad: number;
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED";
  therapist: { id: string; name: string; avatarUrl: string; rating: number };
};

export function SessionList({
  variant, sessions,
}: { variant: "upcoming" | "past"; sessions: SessionRow[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  if (sessions.length === 0) {
    return (
      <Card className="p-10 text-center">
        <p className="font-display text-2xl text-brand-ink">
          {variant === "upcoming" ? "Nothing booked yet." : "No past sessions yet."}
        </p>
        <p className="mt-2 text-brand-ink-soft">
          {variant === "upcoming"
            ? "Book a 30-minute reset for later this week."
            : "Your finished sessions will show here."}
        </p>
        {variant === "upcoming" && (
          <Button asChild className="mt-6"><Link href="/book">Book a Massage</Link></Button>
        )}
      </Card>
    );
  }

  async function cancel(id: string) {
    setCancellingId(id);
    try {
      await apiPatch(`/api/sessions/${id}`, { action: "cancel" });
      startTransition(() => router.refresh());
    } finally { setCancellingId(null); }
  }

  return (
    <ul className="space-y-3">
      {sessions.map(s => {
        const date = new Date(s.scheduledAt);
        return (
          <li key={s.id}>
            <Card className="p-5 flex flex-wrap items-center gap-4">
              <Avatar src={s.therapist.avatarUrl} name={s.therapist.name} size={48} />
              <div className="flex-1 min-w-[12rem]">
                <p className="font-semibold text-brand-ink">{s.therapist.name}</p>
                <p className="text-sm text-brand-ink-soft flex items-center gap-3 mt-0.5">
                  <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" strokeWidth={1.5} /> {formatSessionDate(date)} · {formatSlotTime(date)}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" strokeWidth={1.5} /> Office</span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-brand-ink">{formatDuration(s.durationMin)} · {formatMad(s.priceMad)}</p>
                {s.status === "CANCELLED" && <Badge variant="danger" className="mt-1">Cancelled</Badge>}
                {s.status === "COMPLETED" && (
                  <span className="inline-flex items-center gap-1 text-xs text-brand-ink-soft mt-1">
                    <Star className="h-3.5 w-3.5 text-brand-gold-ink fill-current" /> {s.therapist.rating}
                  </span>
                )}
              </div>
              {variant === "upcoming" && s.status === "CONFIRMED" && (
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button asChild variant="secondary" size="sm"><Link href="/book">Reschedule</Link></Button>
                  <Button
                    variant="ghost" size="sm"
                    onClick={() => cancel(s.id)}
                    disabled={cancellingId === s.id}
                  >
                    {cancellingId === s.id ? "Cancelling..." : "Cancel"}
                  </Button>
                </div>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
```

- [ ] **Step 2: Create `src/app/(employee)/sessions/page.tsx`**

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { SessionList, type SessionRow } from "@/components/employee/session-list";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Sessions — Golden Hands" };

export default async function SessionsPage() {
  const user = await requireUser();
  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
    orderBy: { scheduledAt: "desc" },
    include: { therapist: { select: { id: true, name: true, avatarUrl: true, rating: true } } },
  });

  const now = new Date();
  const upcoming: SessionRow[] = bookings
    .filter(b => b.status === "CONFIRMED" && b.scheduledAt > now)
    .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime())
    .map(b => ({ ...b, scheduledAt: b.scheduledAt.toISOString() }));
  const past: SessionRow[] = bookings
    .filter(b => !(b.status === "CONFIRMED" && b.scheduledAt > now))
    .map(b => ({ ...b, scheduledAt: b.scheduledAt.toISOString() }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Sessions</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Your sessions.</h1>
        <p className="mt-3 text-brand-ink-soft">Upcoming bookings and past visits, in one place.</p>
      </div>
      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-6">
          <SessionList variant="upcoming" sessions={upcoming} />
        </TabsContent>
        <TabsContent value="past" className="mt-6">
          <SessionList variant="past" sessions={past} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

- [ ] **Step 3: Typecheck, commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): /sessions page with upcoming/past tabs + cancel flow"
```

---

## Task 12 — `TherapistCard` + `/therapists` roster page

**Files:**
- Create: `src/components/employee/therapist-card.tsx`
- Create: `src/app/(employee)/therapists/page.tsx`

- [ ] **Step 1: Create `src/components/employee/therapist-card.tsx`**

```tsx
import Link from "next/link";
import { Star, Globe } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import type { Therapist } from "@prisma/client";

export function TherapistCard({ therapist }: { therapist: Therapist }) {
  return (
    <Link href={`/therapists/${therapist.id}`}>
      <Card className="p-6 hover:shadow-lift hover:-translate-y-1 transition">
        <div className="flex items-center gap-4">
          <Avatar src={therapist.avatarUrl} name={therapist.name} size={64} />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-brand-ink">{therapist.name}</p>
            <p className="text-sm text-brand-ink-soft mt-0.5 flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-brand-gold-ink fill-current" /> {therapist.rating} <span className="text-brand-ink-soft/70">({therapist.reviewCount})</span>
              </span>
              <span>{therapist.yearsExperience} yrs</span>
            </p>
            <p className="text-xs text-brand-ink-soft mt-2 inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" strokeWidth={1.5} /> {therapist.languages}
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm text-brand-ink-soft line-clamp-2">{therapist.bio}</p>
      </Card>
    </Link>
  );
}
```

- [ ] **Step 2: Create `src/app/(employee)/therapists/page.tsx`**

```tsx
import { prisma } from "@/lib/db";
import { TherapistCard } from "@/components/employee/therapist-card";

export const metadata = { title: "Therapists — Golden Hands" };

export default async function TherapistsPage() {
  const therapists = await prisma.therapist.findMany({
    orderBy: [{ rating: "desc" }, { reviewCount: "desc" }],
  });
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Therapists</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Meet the team.</h1>
        <p className="mt-3 text-brand-ink-soft">Professional therapists who come to your office. Bookings auto-match the best fit for your time slot.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {therapists.map(t => <TherapistCard key={t.id} therapist={t} />)}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Typecheck, commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): /therapists roster page"
```

---

## Task 13 — Therapist profile page `/therapists/[id]`

**Files:**
- Create: `src/app/(employee)/therapists/[id]/page.tsx`

- [ ] **Step 1: Create `src/app/(employee)/therapists/[id]/page.tsx`**

```tsx
import { notFound } from "next/navigation";
import { Star, Globe, Briefcase } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { prisma } from "@/lib/db";
import { formatSessionDate } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await prisma.therapist.findUnique({ where: { id }, select: { name: true } });
  return { title: `${t?.name ?? "Therapist"} — Golden Hands` };
}

export default async function TherapistProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const therapist = await prisma.therapist.findUnique({ where: { id } });
  if (!therapist) notFound();

  const reviews = await prisma.review.findMany({
    where: { therapistId: id },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <Card className="p-8">
        <div className="flex flex-wrap items-start gap-6">
          <Avatar src={therapist.avatarUrl} name={therapist.name} size={96} />
          <div className="flex-1 min-w-[16rem]">
            <h1 className="font-display text-3xl text-brand-ink">{therapist.name}</h1>
            <p className="mt-2 text-sm text-brand-ink-soft flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 text-brand-gold-ink fill-current" /> {therapist.rating} <span className="text-brand-ink-soft/70">({therapist.reviewCount} reviews)</span></span>
              <span className="inline-flex items-center gap-1"><Briefcase className="h-4 w-4" strokeWidth={1.5} /> {therapist.yearsExperience} years</span>
              <span className="inline-flex items-center gap-1"><Globe className="h-4 w-4" strokeWidth={1.5} /> {therapist.languages}</span>
            </p>
            <p className="mt-4 text-brand-ink leading-relaxed">{therapist.bio}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="lavender">Office sessions</Badge>
              <Badge variant="outline">{therapist.languages.split(",").length} languages</Badge>
            </div>
          </div>
        </div>
      </Card>

      <div>
        <p className="text-eyebrow text-brand-lavender-ink mb-4">Recent reviews</p>
        {reviews.length === 0 ? (
          <Card className="p-8 text-center text-brand-ink-soft">No reviews yet.</Card>
        ) : (
          <ul className="space-y-3">
            {reviews.map(r => (
              <li key={r.id}>
                <Card className="p-5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1 text-sm text-brand-gold-ink">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </span>
                    <span className="text-xs text-brand-ink-soft">{formatSessionDate(r.createdAt)}</span>
                  </div>
                  <p className="text-sm text-brand-ink leading-relaxed">{r.comment ?? "Great session."}</p>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck, commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): therapist profile page with reviews"
```

---

## Task 14 — Stress card (the big dashboard hero card)

**Files:**
- Create: `src/components/employee/stress-meter.tsx`
- Create: `src/components/employee/stress-card.tsx`

- [ ] **Step 1: Create `src/components/employee/stress-meter.tsx`**

```tsx
import { cn } from "@/lib/cn";

const COLORS = ["bg-mood-great", "bg-mood-good", "bg-mood-ok", "bg-mood-tired", "bg-mood-stressed"];

export function StressMeter({ level }: { level: number }) {
  // level: 1..5
  const clamped = Math.max(1, Math.min(5, Math.round(level)));
  return (
    <div className="flex items-center gap-1.5 w-full">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className={cn(
            "h-2.5 flex-1 rounded-full transition",
            i <= clamped ? COLORS[i - 1] : "bg-surface-sunken",
          )}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/employee/stress-card.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MoodCheckIn } from "./mood-check-in";
import { StressMeter } from "./stress-meter";

const LABELS = ["", "Calm", "Steady", "Pressed", "Tired", "Stressed"];

export function StressCard({ stressLevel }: { stressLevel: number }) {
  return (
    <Card className="p-8 md:col-span-2 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-brand-lavender/20 blur-3xl pointer-events-none" />
      <div className="relative grid md:grid-cols-2 gap-8 items-stretch">
        <div>
          <p className="text-eyebrow text-brand-lavender-ink">Today's level</p>
          <p className="font-display text-display-hero text-brand-ink leading-none mt-2">{stressLevel}<span className="text-2xl text-brand-ink-soft">/5</span></p>
          <Badge variant="lavender" className="mt-3">{LABELS[stressLevel] ?? "—"}</Badge>
          <div className="mt-5"><StressMeter level={stressLevel} /></div>
          <p className="mt-4 text-sm text-brand-ink-soft max-w-sm">
            Your stress level is taken from your latest mood check-in. Lower is calmer.
          </p>
        </div>
        <MoodCheckIn />
      </div>
    </Card>
  );
}
```

- [ ] **Step 3: Typecheck, commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): stress card with mood check-in + meter"
```

---

## Task 15 — Smaller dashboard cards (QuickBook, UpcomingSession, MoodTrend, Wellness Streak)

**Files:**
- Create: `src/components/employee/quick-book-card.tsx`
- Create: `src/components/employee/upcoming-session-card.tsx`
- Create: `src/components/employee/mood-trend-card.tsx`
- Create: `src/components/employee/wellness-streak-card.tsx`

- [ ] **Step 1: Create `src/components/employee/quick-book-card.tsx`**

```tsx
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function QuickBookCard({ nextSlotLabel }: { nextSlotLabel: string }) {
  return (
    <Card className="p-7 ring-2 ring-brand-gold/40 shadow-glow-gold relative overflow-hidden">
      <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-brand-gold/20 blur-2xl pointer-events-none" />
      <div className="relative">
        <p className="text-eyebrow text-brand-gold-ink inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} /> Quick book
        </p>
        <p className="font-display text-2xl text-brand-ink mt-3 leading-snug">Take a 30-minute reset.</p>
        <p className="text-sm text-brand-ink-soft mt-2">Next available slot: <span className="text-brand-ink font-medium">{nextSlotLabel}</span></p>
        <Button asChild variant="gold" className="mt-5 w-full">
          <Link href="/book">Book a Massage <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </div>
    </Card>
  );
}
```

- [ ] **Step 2: Create `src/components/employee/upcoming-session-card.tsx`**

```tsx
import Link from "next/link";
import { CalendarClock, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { formatSessionDate, formatSlotTime, formatDuration } from "@/lib/format";

type Props = {
  next: {
    scheduledAt: Date;
    durationMin: number;
    therapist: { name: string; avatarUrl: string };
  } | null;
};

export function UpcomingSessionCard({ next }: Props) {
  if (!next) {
    return (
      <Card className="p-7">
        <p className="text-eyebrow text-brand-ink-soft inline-flex items-center gap-1">
          <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.5} /> Upcoming
        </p>
        <p className="font-display text-xl text-brand-ink mt-3">Nothing booked yet.</p>
        <p className="text-sm text-brand-ink-soft mt-2">A 30-minute reset later this week could land well.</p>
        <Button asChild variant="secondary" className="mt-5 w-full">
          <Link href="/book">Book a Massage <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </Card>
    );
  }
  return (
    <Card className="p-7">
      <p className="text-eyebrow text-brand-ink-soft inline-flex items-center gap-1">
        <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.5} /> Upcoming session
      </p>
      <p className="font-display text-xl text-brand-ink mt-3">{formatSessionDate(next.scheduledAt)} · {formatSlotTime(next.scheduledAt)}</p>
      <div className="mt-4 flex items-center gap-3">
        <Avatar src={next.therapist.avatarUrl} name={next.therapist.name} size={40} />
        <div>
          <p className="text-sm font-medium text-brand-ink">{next.therapist.name}</p>
          <p className="text-xs text-brand-ink-soft">{formatDuration(next.durationMin)} · at your office</p>
        </div>
      </div>
      <Button asChild variant="secondary" className="mt-5 w-full">
        <Link href="/sessions">View details</Link>
      </Button>
    </Card>
  );
}
```

- [ ] **Step 3: Create `src/components/employee/mood-trend-card.tsx`**

```tsx
"use client";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Card } from "@/components/ui/card";

type Point = { day: string; stress: number };

export function MoodTrendCard({ points }: { points: Point[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Last 14 days</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Stress trend</h3>
      <div className="h-40 mt-4 -ml-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points}>
            <XAxis dataKey="day" stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} />
            <YAxis domain={[1, 5]} ticks={[1, 3, 5]} stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} width={20} />
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Line type="monotone" dataKey="stress" stroke="var(--brand-lavender)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--brand-lavender)" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
```

- [ ] **Step 4: Create `src/components/employee/wellness-streak-card.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Flame } from "lucide-react";

export function WellnessStreakCard({ days }: { days: number }) {
  return (
    <Card className="p-7">
      <div className="flex items-center justify-between">
        <p className="text-eyebrow text-brand-ink-soft">Streak</p>
        <Flame className="h-5 w-5 text-brand-gold-ink" strokeWidth={1.5} />
      </div>
      <p className="font-display text-display-hero text-brand-ink leading-none mt-2">{days}</p>
      <p className="mt-2 text-sm text-brand-ink-soft">{days === 1 ? "day" : "days"} of self-care.</p>
      <div className="mt-5 flex gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full ${i < Math.min(7, days) ? "bg-brand-gold" : "bg-surface-sunken"}`}
          />
        ))}
      </div>
    </Card>
  );
}
```

- [ ] **Step 5: Typecheck, commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): quick-book, upcoming-session, mood-trend, streak cards"
```

---

## Task 16 — AssistantPeek + RecentActivity cards + `/assistant` placeholder page

**Files:**
- Create: `src/components/employee/assistant-peek-card.tsx`
- Create: `src/components/employee/recent-activity-card.tsx`
- Create: `src/app/(employee)/assistant/page.tsx`

- [ ] **Step 1: Create `src/components/employee/assistant-peek-card.tsx`**

```tsx
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { AssistantSuggestion } from "@prisma/client";

export function AssistantPeekCard({ suggestion }: { suggestion: AssistantSuggestion | null }) {
  return (
    <Card className="p-7 bg-gradient-to-br from-brand-lavender/15 via-surface-raised to-brand-gold/10">
      <p className="text-eyebrow text-brand-lavender-ink inline-flex items-center gap-1">
        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} /> Wellness assistant
      </p>
      <p className="font-display text-xl text-brand-ink mt-3">{suggestion?.title ?? "Take a deep breath."}</p>
      <p className="mt-2 text-sm text-brand-ink-soft leading-relaxed">{suggestion?.body ?? "Inhale 4, hold 7, exhale 8. Repeat three times."}</p>
      <Link href="/assistant" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-lavender-ink hover:underline">
        Open assistant <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </Card>
  );
}
```

- [ ] **Step 2: Create `src/components/employee/recent-activity-card.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Star } from "lucide-react";
import { formatSessionDate, formatDuration } from "@/lib/format";
import type { Booking, Therapist } from "@prisma/client";

type Row = Booking & { therapist: Pick<Therapist, "name" | "avatarUrl" | "rating"> };

export function RecentActivityCard({ rows }: { rows: Row[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Recent</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Your sessions</h3>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-brand-ink-soft">You haven't booked a massage yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map(r => (
            <li key={r.id} className="flex items-center gap-3">
              <Avatar src={r.therapist.avatarUrl} name={r.therapist.name} size={32} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-brand-ink truncate">{r.therapist.name}</p>
                <p className="text-xs text-brand-ink-soft">{formatSessionDate(r.scheduledAt)} · {formatDuration(r.durationMin)}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-brand-gold-ink">
                <Star className="h-3 w-3 fill-current" /> {r.therapist.rating}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
```

- [ ] **Step 3: Create `src/app/(employee)/assistant/page.tsx`**

```tsx
import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Assistant — Golden Hands" };

export default async function AssistantPage() {
  await requireUser();
  const suggestions = await prisma.assistantSuggestion.findMany({ take: 4 });
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Wellness assistant</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Small habits, big shifts.</h1>
        <p className="mt-3 text-brand-ink-soft">Personalized suggestions based on your stress trends. Full chat coming soon.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {suggestions.map(s => (
          <Card key={s.id} className="p-6">
            <Badge variant="lavender" className="mb-3 capitalize">{s.category}</Badge>
            <p className="font-display text-xl text-brand-ink">{s.title}</p>
            <p className="mt-2 text-sm text-brand-ink-soft leading-relaxed">{s.body}</p>
          </Card>
        ))}
      </div>
      <Card className="p-8 text-center bg-surface-sunken/40">
        <Sparkles className="h-6 w-6 text-brand-lavender-ink mx-auto" strokeWidth={1.5} />
        <p className="mt-3 font-display text-xl text-brand-ink">Chat ships in phase 5.</p>
        <p className="mt-2 text-sm text-brand-ink-soft">For now, the suggestions above rotate based on your trends.</p>
      </Card>
    </div>
  );
}
```

- [ ] **Step 4: Typecheck, commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(employee): assistant-peek, recent-activity cards + /assistant placeholder"
```

---

## Task 17 — Replace `/dashboard` placeholder with real dashboard

**Files:**
- Replace: `src/app/(employee)/dashboard/page.tsx`

- [ ] **Step 1: Replace `src/app/(employee)/dashboard/page.tsx`**

```tsx
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { StressCard } from "@/components/employee/stress-card";
import { QuickBookCard } from "@/components/employee/quick-book-card";
import { UpcomingSessionCard } from "@/components/employee/upcoming-session-card";
import { MoodTrendCard } from "@/components/employee/mood-trend-card";
import { WellnessStreakCard } from "@/components/employee/wellness-streak-card";
import { AssistantPeekCard } from "@/components/employee/assistant-peek-card";
import { RecentActivityCard } from "@/components/employee/recent-activity-card";
import { currentStreakDays } from "@/lib/insights";
import { formatSessionDate, formatSlotTime } from "@/lib/format";

export const metadata = { title: "Dashboard — Golden Hands" };

export default async function DashboardPage() {
  const user = await requireUser();
  const now = new Date();

  // Mood entries (last 30 days) for trend + streak
  const moodSince = new Date(); moodSince.setDate(moodSince.getDate() - 30);
  const moodEntries = await prisma.moodEntry.findMany({
    where: { userId: user.id, createdAt: { gte: moodSince } },
    orderBy: { createdAt: "asc" },
  });

  // Build 14-day trend points (one stress value per day, average if multiple)
  const trendSince = new Date(); trendSince.setDate(trendSince.getDate() - 13); trendSince.setHours(0, 0, 0, 0);
  const trendPoints = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(trendSince); d.setDate(trendSince.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const dayEntries = moodEntries.filter(e => new Date(e.createdAt).toISOString().slice(0, 10) === key);
    const stress = dayEntries.length
      ? dayEntries.reduce((a, e) => a + e.stressLevel, 0) / dayEntries.length
      : user.stressLevel;
    const day = d.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2);
    return { day, stress: Math.round(stress * 10) / 10 };
  });

  // Next upcoming session
  const nextBooking = await prisma.booking.findFirst({
    where: { userId: user.id, status: "CONFIRMED", scheduledAt: { gt: now } },
    orderBy: { scheduledAt: "asc" },
    include: { therapist: { select: { name: true, avatarUrl: true } } },
  });

  // Recent activity — last 3 completed
  const recent = await prisma.booking.findMany({
    where: { userId: user.id, status: "COMPLETED" },
    orderBy: { scheduledAt: "desc" },
    take: 3,
    include: { therapist: { select: { name: true, avatarUrl: true, rating: true } } },
  });

  // Earliest available slot in the next 7 days, any therapist
  const horizon = new Date(now); horizon.setDate(now.getDate() + 7);
  const availability = await prisma.availability.findMany({
    where: { date: { gte: now, lte: horizon } },
    orderBy: { date: "asc" },
  });
  let nextSlotLabel = "this week";
  if (availability.length) {
    const a = availability[0];
    const slots = JSON.parse(a.slotsJson) as string[];
    if (slots.length) {
      const [hh, mm] = slots[0].split(":").map(n => parseInt(n, 10));
      const slotDate = new Date(a.date); slotDate.setHours(hh, mm, 0, 0);
      nextSlotLabel = `${formatSessionDate(slotDate)} at ${formatSlotTime(slotDate)}`;
    }
  }

  // Assistant peek — first suggestion that matches the user's stress band
  const suggestion = await prisma.assistantSuggestion.findFirst({
    where: { trigger: user.stressLevel >= 4 ? "high-stress" : user.stressLevel <= 2 ? "midday" : "tired" },
  });

  const streak = currentStreakDays(moodEntries);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Dashboard</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Today.</h1>
        <p className="mt-2 text-brand-ink-soft">A quick view of how you're doing — and a fast way to do something about it.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        <StressCard stressLevel={user.stressLevel} />
        <QuickBookCard nextSlotLabel={nextSlotLabel} />
        <UpcomingSessionCard
          next={nextBooking ? {
            scheduledAt: nextBooking.scheduledAt,
            durationMin: nextBooking.durationMin,
            therapist: nextBooking.therapist,
          } : null}
        />
        <MoodTrendCard points={trendPoints} />
        <WellnessStreakCard days={streak} />
        <AssistantPeekCard suggestion={suggestion} />
        <RecentActivityCard rows={recent} />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```

Expected: zero errors.

- [ ] **Step 3: Visual sanity check via curl**

```bash
nohup npm run dev > .dev.log 2>&1 &
DEV_PID=$!
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do
  if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ | grep -q 200; then break; fi
  sleep 1
done
sleep 2

COOKIE=$(mktemp)
curl -s -c "$COOKIE" -X POST http://localhost:3000/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{"email":"sara@atlaslabs.co","password":"demo"}' > /dev/null

# Dashboard renders the new cards
DASH=$(mktemp)
curl -s -b "$COOKIE" http://localhost:3000/dashboard > "$DASH"
for term in "Today's level" "Quick book" "Stress trend" "Streak" "Wellness assistant" "Your sessions"; do
  cnt=$(grep -c "$term" "$DASH" || true)
  echo "  '$term': $cnt"
done

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE" "$DASH"
```

Expected: every count >= 1.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(employee): replace dashboard placeholder with real 7-card grid"
```

---

## Task 18 — Phase 2 acceptance gate

**Files:**
- None (verification only)

- [ ] **Step 1: Full verification suite**

```bash
npm run typecheck
npm test
npm run lint
npm run build 2>&1 | tail -30
```

Expected: typecheck zero errors. Tests: previous 13 + new 9–10 = ~22 passing. Lint clean. Build succeeds with route table including `/dashboard`, `/mood`, `/sessions`, `/therapists`, `/therapists/[id]`, `/assistant` (10+ public routes total).

- [ ] **Step 2: End-to-end Phase-2 acceptance via curl**

```bash
nohup npm run dev > .dev.log 2>&1 &
DEV_PID=$!
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do
  if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ | grep -q 200; then break; fi
  sleep 1
done
sleep 2

COOKIE=$(mktemp)
curl -s -c "$COOKIE" -X POST http://localhost:3000/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{"email":"sara@atlaslabs.co","password":"demo"}' > /dev/null

# 1. Dashboard
echo "Test 1 — dashboard greeting:"
curl -s -b "$COOKIE" http://localhost:3000/dashboard | grep -c "Today"

# 2. Mood
echo "Test 2 — /mood:"
curl -s -b "$COOKIE" http://localhost:3000/mood | grep -c "Your mood map"

# 3. Sessions
echo "Test 3 — /sessions:"
curl -s -b "$COOKIE" http://localhost:3000/sessions | grep -c "Your sessions"

# 4. Therapists roster
echo "Test 4 — /therapists:"
curl -s -b "$COOKIE" http://localhost:3000/therapists | grep -c "Meet the team"

# 5. Therapist profile (first one from API)
FIRST_ID=$(curl -s http://localhost:3000/api/therapists | grep -oE '"id":"[^"]+"' | head -1 | cut -d'"' -f4)
echo "Test 5 — /therapists/$FIRST_ID (status):"
curl -s -o /dev/null -w "%{http_code}\n" -b "$COOKIE" "http://localhost:3000/therapists/$FIRST_ID"

# 6. Assistant placeholder
echo "Test 6 — /assistant:"
curl -s -b "$COOKIE" http://localhost:3000/assistant | grep -c "Wellness assistant"

# 7. POST a mood entry
echo "Test 7 — POST /api/mood:"
curl -s -b "$COOKIE" -X POST http://localhost:3000/api/mood \
  -H "Content-Type: application/json" \
  -d '{"mood":"GOOD","stressLevel":2,"note":"Phase 2 acceptance test."}'
echo

# 8. Forbidden vocabulary scan across employee surfaces
ALL=$(mktemp)
for url in /dashboard /mood /sessions /therapists /assistant; do
  curl -s -b "$COOKIE" "http://localhost:3000$url" >> "$ALL"
done
echo "Test 8 — forbidden vocab (must each be 0 real matches):"
for term in "wellness center" "Swedish" "deep tissue" "at home" "find a therapist near you" "massage type" "choose your massage"; do
  cnt=$(grep -i -o "$term" "$ALL" | wc -l)
  echo "  '$term': $cnt"
done
# "spa" check is substring-noisy; if needed grep -i "spa" "$ALL" | head -5 to inspect

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE" "$ALL"
```

Tests 1–6 must each return >= 1 (5 must return 200). Test 7 must return JSON with `"entry":` and a created row. Test 8: every term must show 0 real matches.

- [ ] **Step 3: Commit + tag**

```bash
git add -A
git commit -m "docs: Phase 2 acceptance verification" --allow-empty
git tag phase-2-complete
git log --oneline | head -20
```

---

## Self-review (by plan author)

**Spec coverage (Phase-2 sections):**

| Spec section | Task(s) covered |
|---|---|
| §3 Architecture (employee shell) | Task 2 (sidebar), Task 3 (topbar), Task 4 (layout) |
| §4 Data model (read-side) | Tasks 5, 6, 7 (API handlers reading bookings, mood, therapists) |
| §6 Mock services (mock latency) | Task 1 (`lib/latency.ts`), wired into all 3 API route handlers |
| §8 `/dashboard` (full 3-col grid, 7 cards) | Tasks 14, 15, 16, 17 |
| §8 `/mood` (check-in, heatmap, insights) | Tasks 8, 9, 10 |
| §8 `/sessions` (tabs + reschedule/cancel) | Tasks 5, 11 |
| §8 `/therapists` and `/therapists/[id]` | Tasks 7, 12, 13 |
| §8 `/assistant` (placeholder for Phase 5) | Task 16 |
| §9 Empty / loading / error states | Empty states in session-list, recent-activity, upcoming-session, sessions/[id] cancel error toast (via apiPatch throw → caught in component); Skeleton primitive from Task 1 available for later use |
| §11 Wording lock-in | "Book a Massage", "30-Minute Session" / "60-Minute Session" not used by name in Phase 2 (Phase 3 ships the booking wizard); other locked phrases ("Free your mind", "Professional massage services delivered directly to you.") inherited from Phase 1 |

**Out-of-phase sections (intentionally deferred):**
- `/book` wizard — Phase 3
- Admin (`/admin`, `/admin/team`, `/admin/burnout`, `/admin/reports`, `/admin/budget`) — Phase 4
- Real assistant chat — Phase 5
- Mobile bottom-sheet drawer for the sidebar — Phase 5 polish (placeholder hamburger in topbar for now)

**Placeholder scan:** No "TBD", "TODO", "fill in details", or "similar to Task N" placeholders. Every code step includes full code.

**Type / method consistency:**
- `mockLatency` (Task 1) called from all 3 route handlers (Tasks 5, 6, 7) — matches.
- `apiGet`/`apiPost`/`apiPatch` (Task 1) used in `MoodCheckIn` (Task 9) and `SessionList` (Task 11) — matches.
- `bestDayOfWeek`/`averageStress`/`currentStreakDays` (Task 8 `lib/insights.ts`) used in `/mood` (Task 10) and `/dashboard` (Task 17) — matches.
- `formatSessionDate`/`formatSlotTime`/`formatDuration`/`formatMad` from Phase 1's `@/lib/format` used in session-list (Task 11), upcoming-session-card (Task 15), recent-activity-card (Task 16), dashboard (Task 17) — matches.
- `SessionRow` type (Task 11) only used inside the `SessionList` component file — consistent.
- `EmployeeLayout` (Task 4) replaces the Phase 1 placeholder layout but keeps the same `requireUser` → ADMIN-redirect contract — matches.

**Forbidden vocabulary:** Code grepped — no occurrences of "wellness center", "Swedish", "deep tissue", "at home" (in user-facing copy), "find a therapist near you", "massage type", or "choose your massage". The therapist's `basedIn` field exists in the data model but is not displayed anywhere in Phase 2. The session list uses `"Office"` for location, never `"At the office"` to avoid the "at" prefix pattern.

---

## Acceptance criteria (Phase 2)

After a fresh `npm run db:reset && npm run dev`, signed in as `sara@atlaslabs.co`:

1. **`/dashboard`** renders a 7-card grid: stress card (with mood check-in inside), quick book (with "next available slot"), upcoming session (or empty state), mood trend (Recharts line over 14 days), wellness streak ring, AI assistant peek card, recent activity (last 3 completed bookings).
2. **`/mood`** renders the daily check-in chip row (5 emoji chips), a 30-day heatmap, and three insight tiles (best weekday, average stress, streak).
3. **`/sessions`** renders two tabs (Upcoming / Past) with counts. Upcoming sessions render with Reschedule (→ `/book`) and Cancel buttons. Past sessions show their rating. Empty state shows the right copy and CTA.
4. **`/therapists`** renders a grid of 6 therapist cards sorted by rating desc; clicking a card opens the profile page with reviews.
5. **`/assistant`** placeholder renders 4 suggestion cards and a "Chat ships in phase 5." note.
6. **Sidebar** is visible on lg+ screens with 6 nav items + a Quick Book CTA. Active link is highlighted. **Topbar** shows "Hi, Sara.", theme toggle, sign-out, and avatar.
7. **Cancel flow**: clicking Cancel on an upcoming session calls `/api/sessions/:id` PATCH and removes the row from "Upcoming".
8. **Mood check-in flow**: picking a chip + (optional) note + Save calls `/api/mood` POST. After save, the dashboard's stress card and the mood page update on `router.refresh()`.
9. **Role redirect** still holds: admin visiting `/dashboard` → `/admin`; employee visiting `/admin` → `/dashboard`.
10. **Phase 1 routes still work**: `/`, `/pricing`, `/for-companies`, `/for-employees`, `/sign-in`, `/sign-up`.
11. `npm test` shows the previous 13 tests plus ~9 new tests (3 mood, 4 sessions, 3 therapists, 7 insights — counts may vary slightly depending on Vitest's case grouping; **at minimum 22 total**).
12. `npm run typecheck`, `npm run lint`, and `npm run build` all pass.
13. Forbidden-vocabulary scan across all 5 employee surfaces returns zero real matches.

---

**End of Phase 2 plan.** Phases 3 (Booking wizard), 4 (Admin shell), and 5 (Assistant chat + Checkout + polish) follow.
