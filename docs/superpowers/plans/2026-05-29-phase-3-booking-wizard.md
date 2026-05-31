# Phase 3 — Booking Wizard

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the `/book` 4-step wizard — the centerpiece interaction of the product. Employees walk through Office → Duration → When → Confirm, with the therapist auto-assigned server-side based on availability and rating. Bookings persist to the DB and show up immediately on `/sessions` and the dashboard.

**Architecture:** `/book` is a server component that pre-fetches the user's company (for office address) and 14 days of availability windows, then hands off to a `<BookingWizard>` client component that owns the wizard state. The wizard syncs `?step=N` to the URL so the back button works. AnimatePresence wraps the steps for slide+fade transitions. Step 3 calls `/api/availability?date=YYYY-MM-DD` to fetch slot grids on demand. Step 4 previews the auto-assigned therapist via `POST /api/bookings/preview`. The final Book action calls `POST /api/bookings` which atomically validates the slot, re-runs auto-assignment server-side (so the preview can't be tampered with), and writes the row.

**Tech Stack:** Already in place — Next.js 16, React 19, Framer Motion (slide transitions), Tailwind v4, Prisma + SQLite, shadcn-style primitives, mock-latency helper, `apiPost`/`apiGet`. Phase 3 adds no new dependencies.

**Spec:** `docs/superpowers/specs/2026-05-28-golden-hands-wellness-design.md` — sections §4 Data model · §5 Service catalog (30/60 min only) · §8 `/book` page · §11 Wording lock-in.

**Phase scope:**
- `lib/booking.ts` — pure auto-assignment logic (highest rating, ties broken by least bookings this week) + tests
- `POST /api/bookings` — atomic create with server-side auto-assignment + tests
- `POST /api/bookings/preview` — returns the therapist that would be assigned, no create + tests
- `GET /api/availability?date=YYYY-MM-DD` — aggregated slots across all therapists with counts + tests
- `<BookingWizard>` client component (URL-synced state machine)
- `<BookingProgress>` (4-dot progress) + `<BookingSummaryChip>` (persistent right-rail summary on desktop)
- Step components: `<StepOffice>`, `<StepDuration>`, `<StepWhen>`, `<StepConfirm>`, `<StepSuccess>`
- `<DatePicker>` (14-day weekday strip) + `<SlotGrid>` (time-slot picker)
- `/book/page.tsx` — server shell that initializes the wizard
- Sidebar's Quick Book CTA and "Book a Massage" dashboard buttons now route to a working flow

**Out of phase scope:**
- Reschedule UI (currently routes to `/book` — Phase 5 adds a real reschedule flow)
- Real Stripe payment — Phase 5
- Therapist preference handling beyond auto-assignment — out of MVP scope
- Multi-office picker — single-office in Phase 3 (data model supports it later)

---

## File structure created or modified

```
golden-hands-wellness/
├── src/
│   ├── app/
│   │   ├── (employee)/book/page.tsx               # NEW — server shell
│   │   └── api/
│   │       ├── availability/route.ts              # NEW — GET ?date=
│   │       └── bookings/
│   │           ├── route.ts                       # NEW — POST create
│   │           └── preview/route.ts               # NEW — POST preview assignment
│   │
│   ├── components/employee/booking/
│   │   ├── booking-wizard.tsx                     # NEW — client orchestrator
│   │   ├── booking-progress.tsx                   # NEW — 4-dot progress
│   │   ├── booking-summary-chip.tsx               # NEW — right-rail summary
│   │   ├── step-office.tsx                        # NEW
│   │   ├── step-duration.tsx                      # NEW
│   │   ├── step-when.tsx                          # NEW
│   │   ├── step-confirm.tsx                       # NEW
│   │   ├── step-success.tsx                       # NEW
│   │   ├── date-picker.tsx                        # NEW — 14-day strip
│   │   └── slot-grid.tsx                          # NEW
│   │
│   └── lib/
│       └── booking.ts                             # NEW — auto-assignment logic
│
└── tests/
    ├── booking.test.ts                            # NEW — pure logic
    ├── api-availability.test.ts                   # NEW
    └── api-bookings.test.ts                       # NEW
```

---

## Task 1 — `lib/booking.ts` pure auto-assignment logic with tests

**Files:**
- Create: `src/lib/booking.ts`
- Create: `tests/booking.test.ts`

The auto-assignment function takes (a) the list of therapists who have the requested slot available and (b) a count of confirmed bookings each has in the chosen week. It returns the therapist with the highest rating; if multiple tie, the one with the fewest bookings this week.

- [ ] **Step 1: Write the failing test at `tests/booking.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { pickTherapist, type Candidate } from "@/lib/booking";

function mk(id: string, rating: number, bookingsThisWeek: number): Candidate {
  return { id, name: id, rating, bookingsThisWeek };
}

describe("pickTherapist", () => {
  it("returns null when no candidates", () => {
    expect(pickTherapist([])).toBeNull();
  });

  it("picks the highest-rated candidate", () => {
    const c = [mk("a", 4.7, 0), mk("b", 4.9, 5), mk("c", 4.8, 0)];
    expect(pickTherapist(c)?.id).toBe("b");
  });

  it("breaks ties by least bookings this week", () => {
    const c = [mk("a", 4.9, 3), mk("b", 4.9, 1), mk("c", 4.9, 5)];
    expect(pickTherapist(c)?.id).toBe("b");
  });

  it("breaks deeper ties deterministically by id", () => {
    const c = [mk("zzz", 4.8, 0), mk("aaa", 4.8, 0)];
    expect(pickTherapist(c)?.id).toBe("aaa");
  });
});
```

- [ ] **Step 2: Run, confirm failure**

```bash
npm test -- booking
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement `src/lib/booking.ts`**

```ts
export type Candidate = {
  id: string;
  name: string;
  rating: number;
  bookingsThisWeek: number;
};

/**
 * Pick the therapist to assign to a booking.
 * Order: highest rating, then fewest bookings this week, then id asc.
 */
export function pickTherapist(candidates: Candidate[]): Candidate | null {
  if (candidates.length === 0) return null;
  return [...candidates].sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    if (a.bookingsThisWeek !== b.bookingsThisWeek) return a.bookingsThisWeek - b.bookingsThisWeek;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  })[0];
}

/**
 * The Monday-anchored start of the week containing `date`.
 */
export function startOfWeek(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  // ISO week: Monday = 1, ..., Sunday = 7. JS getDay(): Sunday = 0.
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Combine a date (any time) with an "HH:mm" string into a Date with that wall-clock time.
 */
export function combineDateAndSlot(date: Date, slot: string): Date {
  const [hh, mm] = slot.split(":").map(n => parseInt(n, 10));
  const d = new Date(date);
  d.setHours(hh, mm, 0, 0);
  return d;
}
```

- [ ] **Step 4: Confirm pass + full suite**

```bash
npm test -- booking
npm test
```

Expected: `booking` 4 cases pass; full suite goes from 31 to 35 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): booking auto-assignment + week/slot helpers with tests"
```

---

## Task 2 — `/api/availability` GET with tests

**Files:**
- Create: `src/app/api/availability/route.ts`
- Create: `tests/api-availability.test.ts`

For a given `date=YYYY-MM-DD`, return the union of all slots across all therapists for that day, with a count of how many therapists have each slot open. Bookings already on the day reduce the available count.

- [ ] **Step 1: Write failing test at `tests/api-availability.test.ts`**

```ts
import { describe, it, expect, beforeAll } from "vitest";
import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { GET } from "@/app/api/availability/route";

let seedDateStr: string;

beforeAll(async () => {
  await runSeed();
  // Find a date with at least one availability row
  const av = await prisma.availability.findFirst({ orderBy: { date: "asc" } });
  seedDateStr = av!.date.toISOString().slice(0, 10);
});

describe("GET /api/availability", () => {
  it("returns slots with availableCount for a date with availability", async () => {
    const res = await GET(new Request(`http://localhost/api/availability?date=${seedDateStr}`));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(data.slots)).toBe(true);
    expect(data.slots.length).toBeGreaterThan(0);
    for (const s of data.slots) {
      expect(typeof s.time).toBe("string");
      expect(s.time).toMatch(/^\d{2}:\d{2}$/);
      expect(typeof s.availableCount).toBe("number");
      expect(s.availableCount).toBeGreaterThanOrEqual(0);
    }
  });

  it("returns empty slots for a date with no availability (e.g. far future)", async () => {
    const res = await GET(new Request("http://localhost/api/availability?date=2099-12-31"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.slots).toEqual([]);
  });

  it("rejects invalid date format", async () => {
    const res = await GET(new Request("http://localhost/api/availability?date=banana"));
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 2: Confirm failure**

```bash
npm test -- api-availability
```

- [ ] **Step 3: Create `src/app/api/availability/route.ts`**

```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { mockLatency } from "@/lib/latency";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export async function GET(req: Request) {
  await mockLatency();
  const url = new URL(req.url);
  const dateStr = url.searchParams.get("date");
  const parsed = dateSchema.safeParse(dateStr);
  if (!parsed.success) return NextResponse.json({ error: "Invalid date" }, { status: 400 });

  const dayStart = new Date(`${parsed.data}T00:00:00.000Z`);
  const dayEnd = new Date(`${parsed.data}T23:59:59.999Z`);

  const availabilities = await prisma.availability.findMany({
    where: { date: { gte: dayStart, lte: dayEnd } },
  });

  // Count bookings on that day per therapist + slot (HH:mm)
  const bookings = await prisma.booking.findMany({
    where: {
      status: "CONFIRMED",
      scheduledAt: { gte: dayStart, lte: dayEnd },
    },
    select: { therapistId: true, scheduledAt: true },
  });

  const bookedKey = new Set<string>();
  for (const b of bookings) {
    const hh = b.scheduledAt.getUTCHours().toString().padStart(2, "0");
    const mm = b.scheduledAt.getUTCMinutes().toString().padStart(2, "0");
    bookedKey.add(`${b.therapistId}@${hh}:${mm}`);
  }

  // Aggregate slot → set of therapistIds available
  const slotMap = new Map<string, Set<string>>();
  for (const a of availabilities) {
    const slots = JSON.parse(a.slotsJson) as string[];
    for (const time of slots) {
      if (bookedKey.has(`${a.therapistId}@${time}`)) continue;
      if (!slotMap.has(time)) slotMap.set(time, new Set());
      slotMap.get(time)!.add(a.therapistId);
    }
  }

  const slots = Array.from(slotMap.entries())
    .map(([time, set]) => ({ time, availableCount: set.size }))
    .sort((a, b) => a.time.localeCompare(b.time));

  return NextResponse.json({ slots });
}
```

- [ ] **Step 4: Confirm pass + commit**

```bash
npm test -- api-availability
git add -A
git commit -m "feat(api): /api/availability with per-slot therapist counts + tests"
```

---

## Task 3 — `POST /api/bookings` create + `POST /api/bookings/preview` assignment preview with tests

**Files:**
- Create: `src/app/api/bookings/route.ts`
- Create: `src/app/api/bookings/preview/route.ts`
- Create: `tests/api-bookings.test.ts`

Both endpoints share the auto-assignment logic. Preview returns the therapist; create persists the booking. The shared helper lives inside the route file (small enough to inline; if Phase 4 needs it elsewhere, hoist to `lib/booking.ts`).

- [ ] **Step 1: Write failing test at `tests/api-bookings.test.ts`**

```ts
import { vi, describe, it, expect, beforeAll } from "vitest";

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return { ...actual, getSession: vi.fn(async () => null) };
});

import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { POST as POST_CREATE } from "@/app/api/bookings/route";
import { POST as POST_PREVIEW } from "@/app/api/bookings/preview/route";
import * as authMod from "@/lib/auth";

const mockedAuth = authMod as unknown as { getSession: ReturnType<typeof vi.fn> };

let userId: string;
let availDateStr: string;
let availSlot: string;

beforeAll(async () => {
  await runSeed();
  const user = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  userId = user!.id;
  mockedAuth.getSession.mockResolvedValue({ userId, role: "EMPLOYEE" });

  // Find a future availability date + slot
  const future = await prisma.availability.findFirst({
    where: { date: { gt: new Date() } },
    orderBy: { date: "asc" },
  });
  availDateStr = future!.date.toISOString().slice(0, 10);
  const slots = JSON.parse(future!.slotsJson) as string[];
  availSlot = slots[0];
});

function payload() {
  return {
    scheduledAt: `${availDateStr}T${availSlot}:00.000Z`,
    durationMin: 30,
  };
}

describe("POST /api/bookings/preview", () => {
  it("returns a therapist for an available slot", async () => {
    const res = await POST_PREVIEW(
      new Request("http://localhost/api/bookings/preview", {
        method: "POST",
        body: JSON.stringify(payload()),
      }),
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.therapist?.id).toBeTruthy();
    expect(typeof data.therapist.name).toBe("string");
  });

  it("returns 409 when no therapist is available for the slot", async () => {
    const res = await POST_PREVIEW(
      new Request("http://localhost/api/bookings/preview", {
        method: "POST",
        body: JSON.stringify({
          scheduledAt: "2099-12-31T09:00:00.000Z",
          durationMin: 30,
        }),
      }),
    );
    expect(res.status).toBe(409);
  });

  it("rejects invalid durationMin", async () => {
    const res = await POST_PREVIEW(
      new Request("http://localhost/api/bookings/preview", {
        method: "POST",
        body: JSON.stringify({ scheduledAt: payload().scheduledAt, durationMin: 45 }),
      }),
    );
    expect(res.status).toBe(400);
  });
});

describe("POST /api/bookings", () => {
  it("creates a confirmed booking with the auto-assigned therapist", async () => {
    const before = await prisma.booking.count({ where: { userId } });
    const res = await POST_CREATE(
      new Request("http://localhost/api/bookings", {
        method: "POST",
        body: JSON.stringify(payload()),
      }),
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.booking.userId).toBe(userId);
    expect(data.booking.status).toBe("CONFIRMED");
    expect(data.booking.durationMin).toBe(30);
    expect(data.booking.priceMad).toBe(180);
    expect(data.booking.therapistId).toBeTruthy();
    const after = await prisma.booking.count({ where: { userId } });
    expect(after).toBe(before + 1);
  });

  it("rejects unauthenticated requests", async () => {
    mockedAuth.getSession.mockResolvedValueOnce(null);
    const res = await POST_CREATE(
      new Request("http://localhost/api/bookings", {
        method: "POST",
        body: JSON.stringify(payload()),
      }),
    );
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 2: Confirm failure**

```bash
npm test -- api-bookings
```

- [ ] **Step 3: Create `src/app/api/bookings/route.ts`**

```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";
import { pickTherapist, startOfWeek, type Candidate } from "@/lib/booking";

const bookingSchema = z.object({
  scheduledAt: z.string().datetime(),
  durationMin: z.union([z.literal(30), z.literal(60)]),
});

export async function POST(req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const scheduledAt = new Date(parsed.data.scheduledAt);
  const durationMin = parsed.data.durationMin;
  const priceMad = durationMin === 30 ? 180 : 300;

  const assignment = await autoAssign(scheduledAt);
  if (!assignment) return NextResponse.json({ error: "No therapist available" }, { status: 409 });

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const booking = await prisma.booking.create({
    data: {
      userId: session.userId,
      companyId: user.companyId,
      therapistId: assignment.id,
      durationMin,
      priceMad,
      scheduledAt,
      status: "CONFIRMED",
    },
  });

  return NextResponse.json({ booking });
}

/**
 * Returns the therapist that should be assigned to a slot, or null if none free.
 * Shared between POST /api/bookings and POST /api/bookings/preview.
 */
export async function autoAssign(scheduledAt: Date): Promise<Candidate | null> {
  const hh = scheduledAt.getUTCHours().toString().padStart(2, "0");
  const mm = scheduledAt.getUTCMinutes().toString().padStart(2, "0");
  const slotTime = `${hh}:${mm}`;
  const dayStart = new Date(scheduledAt); dayStart.setUTCHours(0, 0, 0, 0);
  const dayEnd = new Date(scheduledAt); dayEnd.setUTCHours(23, 59, 59, 999);

  const availabilities = await prisma.availability.findMany({
    where: { date: { gte: dayStart, lte: dayEnd } },
  });
  const eligibleIds = new Set<string>();
  for (const a of availabilities) {
    const slots = JSON.parse(a.slotsJson) as string[];
    if (slots.includes(slotTime)) eligibleIds.add(a.therapistId);
  }
  if (eligibleIds.size === 0) return null;

  // Drop therapists already booked at exactly this slot
  const conflicts = await prisma.booking.findMany({
    where: {
      status: "CONFIRMED",
      scheduledAt,
      therapistId: { in: Array.from(eligibleIds) },
    },
    select: { therapistId: true },
  });
  for (const c of conflicts) eligibleIds.delete(c.therapistId);
  if (eligibleIds.size === 0) return null;

  const therapists = await prisma.therapist.findMany({
    where: { id: { in: Array.from(eligibleIds) } },
  });
  const weekStart = startOfWeek(scheduledAt);
  const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 7);

  const counts = await prisma.booking.groupBy({
    by: ["therapistId"],
    where: {
      status: "CONFIRMED",
      scheduledAt: { gte: weekStart, lt: weekEnd },
      therapistId: { in: Array.from(eligibleIds) },
    },
    _count: { therapistId: true },
  });
  const countMap = new Map<string, number>();
  for (const c of counts) countMap.set(c.therapistId, c._count.therapistId);

  const candidates: Candidate[] = therapists.map(t => ({
    id: t.id,
    name: t.name,
    rating: t.rating,
    bookingsThisWeek: countMap.get(t.id) ?? 0,
  }));
  return pickTherapist(candidates);
}
```

- [ ] **Step 4: Create `src/app/api/bookings/preview/route.ts`**

```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { mockLatency } from "@/lib/latency";
import { prisma } from "@/lib/db";
import { autoAssign } from "../route";

const schema = z.object({
  scheduledAt: z.string().datetime(),
  durationMin: z.union([z.literal(30), z.literal(60)]),
});

export async function POST(req: Request) {
  await mockLatency();
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const assignment = await autoAssign(new Date(parsed.data.scheduledAt));
  if (!assignment) return NextResponse.json({ error: "No therapist available" }, { status: 409 });

  // Hydrate full therapist row so the preview can render avatar etc.
  const therapist = await prisma.therapist.findUnique({ where: { id: assignment.id } });
  return NextResponse.json({ therapist });
}
```

- [ ] **Step 5: Confirm pass + full suite + commit**

```bash
npm test -- api-bookings
npm test
git add -A
git commit -m "feat(api): /api/bookings POST + /api/bookings/preview with auto-assignment + tests"
```

Expected: api-bookings has 5 passing tests; full suite goes from ~38 to ~43.

---

## Task 4 — `BookingProgress` + `BookingSummaryChip`

**Files:**
- Create: `src/components/employee/booking/booking-progress.tsx`
- Create: `src/components/employee/booking/booking-summary-chip.tsx`

Shared chrome for the wizard. The progress shows 4 dots and a small label; the summary chip is a sticky right-rail card on desktop that accumulates choices.

- [ ] **Step 1: Create `src/components/employee/booking/booking-progress.tsx`**

```tsx
import { cn } from "@/lib/cn";

const LABELS = ["Your office", "How long?", "When?", "Confirm"];

export function BookingProgress({ step }: { step: 1 | 2 | 3 | 4 }) {
  return (
    <div className="flex items-center gap-3">
      <p className="text-eyebrow text-brand-ink-soft">Step {step} / 4</p>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map(i => (
          <span
            key={i}
            className={cn(
              "h-2 w-2 rounded-full transition",
              i <= step ? "bg-brand-lavender" : "bg-surface-sunken",
            )}
          />
        ))}
      </div>
      <p className="text-sm text-brand-ink-soft">{LABELS[step - 1]}</p>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/employee/booking/booking-summary-chip.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { CalendarClock, Clock, MapPin, Sparkles, User as UserIcon } from "lucide-react";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

export type WizardState = {
  officeAddress: string;
  durationMin: 30 | 60 | null;
  scheduledAt: Date | null;
  therapist: { id: string; name: string; avatarUrl: string } | null;
};

export function BookingSummaryChip({ state }: { state: WizardState }) {
  const priceMad = state.durationMin === 30 ? 180 : state.durationMin === 60 ? 300 : null;
  return (
    <Card className="p-6 sticky top-24 hidden lg:block">
      <p className="text-eyebrow text-brand-ink-soft mb-4">Your booking</p>
      <ul className="space-y-3 text-sm">
        <Row icon={<MapPin className="h-4 w-4" strokeWidth={1.5} />} label="Office" value={state.officeAddress} />
        <Row icon={<Clock className="h-4 w-4" strokeWidth={1.5} />} label="Duration" value={state.durationMin ? formatDuration(state.durationMin) : "—"} />
        <Row icon={<CalendarClock className="h-4 w-4" strokeWidth={1.5} />} label="When" value={state.scheduledAt ? `${formatSessionDate(state.scheduledAt)} · ${formatSlotTime(state.scheduledAt)}` : "—"} />
        <Row icon={<UserIcon className="h-4 w-4" strokeWidth={1.5} />} label="Therapist" value={state.therapist?.name ?? "—"} />
        <Row icon={<Sparkles className="h-4 w-4 text-brand-gold-ink" strokeWidth={1.5} />} label="Total" value={priceMad ? formatMad(priceMad) : "—"} bold />
      </ul>
    </Card>
  );
}

function Row({ icon, label, value, bold = false }: { icon: React.ReactNode; label: string; value: string; bold?: boolean }) {
  return (
    <li className="flex items-center gap-3">
      <span className="text-brand-ink-soft">{icon}</span>
      <span className="text-brand-ink-soft flex-1">{label}</span>
      <span className={bold ? "font-semibold text-brand-ink" : "text-brand-ink"}>{value}</span>
    </li>
  );
}
```

- [ ] **Step 3: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(booking): progress indicator + summary chip"
```

---

## Task 5 — Step 1 (Office) + Step 2 (Duration) components

**Files:**
- Create: `src/components/employee/booking/step-office.tsx`
- Create: `src/components/employee/booking/step-duration.tsx`

- [ ] **Step 1: Create `src/components/employee/booking/step-office.tsx`**

```tsx
"use client";
import { Building2, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function StepOffice({
  companyName, officeAddress, onContinue,
}: { companyName: string; officeAddress: string; onContinue: () => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-display-section text-brand-ink">Your office.</h1>
        <p className="mt-2 text-brand-ink-soft">We deliver every session to your workplace. Confirm the address below.</p>
      </div>
      <Card className="p-8 flex items-start gap-5">
        <div className="h-14 w-14 rounded-3xl bg-brand-lavender/15 grid place-items-center shrink-0">
          <Building2 className="h-6 w-6 text-brand-lavender-ink" strokeWidth={1.5} />
        </div>
        <div>
          <p className="text-eyebrow text-brand-ink-soft">Workplace</p>
          <p className="font-display text-2xl text-brand-ink mt-1">{companyName}</p>
          <p className="text-brand-ink-soft mt-1">{officeAddress}</p>
        </div>
      </Card>
      <div className="flex justify-end">
        <Button size="lg" onClick={onContinue} className="gap-2">Continue <ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/employee/booking/step-duration.tsx`**

```tsx
"use client";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type Choice = 30 | 60;

export function StepDuration({
  value, onChange, onBack, onContinue,
}: {
  value: Choice | null;
  onChange: (d: Choice) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-display-section text-brand-ink">How long?</h1>
        <p className="mt-2 text-brand-ink-soft">Pick the duration that fits your day.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <DurationOption value={30} price={180} active={value === 30} onClick={() => onChange(30)}>
          A focused reset between meetings.
        </DurationOption>
        <DurationOption value={60} price={300} active={value === 60} onClick={() => onChange(60)}>
          A full unwind to release tension.
        </DurationOption>
      </div>
      <div className="flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack} className="gap-2"><ArrowLeft className="h-4 w-4" /> Back</Button>
        <Button size="lg" onClick={onContinue} disabled={!value} className="gap-2">Continue <ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

function DurationOption({
  value, price, active, onClick, children,
}: { value: Choice; price: number; active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        "p-8 cursor-pointer transition relative",
        active ? "ring-2 ring-brand-lavender shadow-glow-lavender" : "hover:-translate-y-1 hover:shadow-lift",
      )}
    >
      <p className="text-eyebrow text-brand-ink-soft">{value === 30 ? "Quick reset" : "Full session"}</p>
      <p className="font-display text-display-card text-brand-ink mt-3">{value} min</p>
      <p className="text-brand-ink-soft text-sm mt-2 leading-relaxed">{children}</p>
      <p className="mt-6 font-semibold text-brand-ink">{price} MAD</p>
    </Card>
  );
}
```

- [ ] **Step 3: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(booking): step 1 (office confirm) + step 2 (duration picker)"
```

---

## Task 6 — `DatePicker` + `SlotGrid` components

**Files:**
- Create: `src/components/employee/booking/date-picker.tsx`
- Create: `src/components/employee/booking/slot-grid.tsx`

- [ ] **Step 1: Create `src/components/employee/booking/date-picker.tsx`**

```tsx
"use client";
import { cn } from "@/lib/cn";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS    = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export function DatePicker({
  value, onChange,
}: { value: Date | null; onChange: (d: Date) => void }) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(today); d.setDate(today.getDate() + i);
    return d;
  });
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
      {days.map(d => {
        const dow = d.getDay();
        const isWeekend = dow === 0 || dow === 6;
        const selected = value && d.toDateString() === value.toDateString();
        return (
          <button
            key={d.toISOString()}
            type="button"
            disabled={isWeekend}
            onClick={() => onChange(d)}
            className={cn(
              "flex flex-col items-center justify-center min-w-[64px] h-20 px-3 rounded-2xl border transition",
              selected
                ? "bg-brand-ink text-white border-brand-ink"
                : isWeekend
                  ? "border-surface-border text-brand-ink-soft/40 cursor-not-allowed"
                  : "border-surface-border hover:bg-surface-sunken text-brand-ink",
            )}
          >
            <span className="text-[11px] uppercase tracking-wide">{DAY_NAMES[dow]}</span>
            <span className="font-display text-2xl mt-1">{d.getDate()}</span>
            <span className="text-[10px] opacity-70">{MONTHS[d.getMonth()]}</span>
          </button>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/employee/booking/slot-grid.tsx`**

```tsx
"use client";
import { cn } from "@/lib/cn";

export type Slot = { time: string; availableCount: number };

export function SlotGrid({
  slots, value, onChange, loading,
}: {
  slots: Slot[];
  value: string | null;
  onChange: (time: string) => void;
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-surface-sunken animate-shimmer bg-gradient-to-r from-surface-sunken via-surface-raised to-surface-sunken bg-[length:200%_100%]" />
        ))}
      </div>
    );
  }
  if (slots.length === 0) {
    return (
      <p className="text-sm text-brand-ink-soft text-center py-10">No slots available on this day.</p>
    );
  }
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {slots.map(s => {
        const free = s.availableCount > 0;
        const active = value === s.time;
        return (
          <button
            key={s.time}
            type="button"
            disabled={!free}
            onClick={() => onChange(s.time)}
            className={cn(
              "h-12 rounded-xl border text-sm font-medium transition",
              active
                ? "bg-brand-ink text-white border-brand-ink"
                : free
                  ? "border-surface-border bg-brand-lavender/10 text-brand-ink hover:bg-brand-lavender/20"
                  : "border-transparent bg-status-danger/10 text-status-danger/70 cursor-not-allowed line-through",
            )}
          >
            {s.time}
          </button>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 3: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(booking): 14-day date picker + slot grid"
```

---

## Task 7 — Step 3 (When) using DatePicker + SlotGrid

**Files:**
- Create: `src/components/employee/booking/step-when.tsx`

- [ ] **Step 1: Create `src/components/employee/booking/step-when.tsx`**

```tsx
"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DatePicker } from "./date-picker";
import { SlotGrid, type Slot } from "./slot-grid";
import { apiGet } from "@/lib/api-client";

type Value = { date: Date | null; time: string | null };

export function StepWhen({
  value, onChange, onBack, onContinue,
}: {
  value: Value;
  onChange: (v: Value) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!value.date) return;
    let cancelled = false;
    setLoading(true);
    const key = value.date.toISOString().slice(0, 10);
    apiGet<{ slots: Slot[] }>(`/api/availability?date=${key}`)
      .then(data => { if (!cancelled) setSlots(data.slots); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [value.date]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-display-section text-brand-ink">When?</h1>
        <p className="mt-2 text-brand-ink-soft">Pick a day in the next two weeks, then a time slot.</p>
      </div>
      <Card className="p-6 space-y-6">
        <DatePicker
          value={value.date}
          onChange={d => onChange({ date: d, time: null })}
        />
        {value.date ? (
          <SlotGrid
            slots={slots}
            value={value.time}
            loading={loading}
            onChange={t => onChange({ date: value.date, time: t })}
          />
        ) : (
          <p className="text-sm text-brand-ink-soft text-center py-10">Choose a day to see open slots.</p>
        )}
      </Card>
      <div className="flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack} className="gap-2"><ArrowLeft className="h-4 w-4" /> Back</Button>
        <Button size="lg" onClick={onContinue} disabled={!value.date || !value.time} className="gap-2">
          Continue <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(booking): step 3 (when) — date picker + live slot grid"
```

---

## Task 8 — Step 4 (Confirm) + Step Success

**Files:**
- Create: `src/components/employee/booking/step-confirm.tsx`
- Create: `src/components/employee/booking/step-success.tsx`

- [ ] **Step 1: Create `src/components/employee/booking/step-confirm.tsx`**

```tsx
"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { apiPost } from "@/lib/api-client";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

export type AssignedTherapist = { id: string; name: string; avatarUrl: string };
type Booked = { id: string };

type Props = {
  officeAddress: string;
  scheduledAt: Date;
  durationMin: 30 | 60;
  onBack: () => void;
  onBooked: (b: Booked, t: AssignedTherapist) => void;
  onTherapistResolved: (t: AssignedTherapist) => void;
};

export function StepConfirm({ officeAddress, scheduledAt, durationMin, onBack, onBooked, onTherapistResolved }: Props) {
  const [therapist, setTherapist] = useState<AssignedTherapist | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const priceMad = durationMin === 30 ? 180 : 300;

  useEffect(() => {
    let cancelled = false;
    setPreviewError(null);
    apiPost<{ therapist: AssignedTherapist }>("/api/bookings/preview", {
      scheduledAt: scheduledAt.toISOString(),
      durationMin,
    })
      .then(data => {
        if (cancelled) return;
        setTherapist(data.therapist);
        onTherapistResolved(data.therapist);
      })
      .catch(e => { if (!cancelled) setPreviewError(e.message ?? "Could not find an available therapist."); });
    return () => { cancelled = true; };
  }, [scheduledAt, durationMin, onTherapistResolved]);

  async function confirm() {
    setSubmitting(true); setError(null);
    try {
      const data = await apiPost<{ booking: Booked & { therapistId: string } }>("/api/bookings", {
        scheduledAt: scheduledAt.toISOString(),
        durationMin,
      });
      onBooked({ id: data.booking.id }, therapist!);
    } catch (e) {
      setError((e as Error).message ?? "Could not book. Please try again.");
    } finally { setSubmitting(false); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-display-section text-brand-ink">Confirm.</h1>
        <p className="mt-2 text-brand-ink-soft">One last look before we book.</p>
      </div>
      <Card className="p-8 space-y-5">
        <Row label="Date"     value={`${formatSessionDate(scheduledAt)} · ${formatSlotTime(scheduledAt)}`} />
        <Row label="Duration" value={`${formatDuration(durationMin)} · ${formatMad(priceMad)}`} />
        <Row label="Office"   value={officeAddress} />
        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="text-sm text-brand-ink-soft">Therapist</span>
          {therapist ? (
            <div className="flex items-center gap-3">
              <Avatar src={therapist.avatarUrl} name={therapist.name} size={36} />
              <span className="font-medium text-brand-ink">{therapist.name}</span>
            </div>
          ) : previewError ? (
            <span className="text-sm text-status-danger">{previewError}</span>
          ) : (
            <span className="text-sm text-brand-ink-soft">Finding the best fit…</span>
          )}
        </div>
      </Card>
      {error && <p className="text-sm text-status-danger text-right">{error}</p>}
      <div className="flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack} disabled={submitting} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button size="lg" onClick={confirm} disabled={!therapist || submitting} className="gap-2">
          {submitting ? <><Sparkles className="h-4 w-4 animate-pulse" /> Booking...</> : <><Check className="h-4 w-4" /> Book — {formatMad(priceMad)}</>}
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-sm text-brand-ink-soft">{label}</span>
      <span className="font-medium text-brand-ink text-right">{value}</span>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/employee/booking/step-success.tsx`**

```tsx
"use client";
import Link from "next/link";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

type Props = {
  scheduledAt: Date;
  durationMin: 30 | 60;
  therapist: { name: string; avatarUrl: string };
};

export function StepSuccess({ scheduledAt, durationMin, therapist }: Props) {
  const priceMad = durationMin === 30 ? 180 : 300;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 text-center max-w-lg mx-auto"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
        className="mx-auto h-20 w-20 rounded-full bg-status-success/20 grid place-items-center"
      >
        <Check className="h-9 w-9 text-status-success" strokeWidth={2} />
      </motion.div>
      <div>
        <h1 className="font-display text-display-section text-brand-ink">You&apos;re booked.</h1>
        <p className="mt-2 text-brand-ink-soft">We&apos;ll see you at the office. A confirmation appears in your sessions list.</p>
      </div>
      <Card className="p-6 text-left space-y-3">
        <div className="flex items-center gap-3">
          <Avatar src={therapist.avatarUrl} name={therapist.name} size={48} />
          <div>
            <p className="font-semibold text-brand-ink">{therapist.name}</p>
            <p className="text-sm text-brand-ink-soft">{formatSessionDate(scheduledAt)} · {formatSlotTime(scheduledAt)} · {formatDuration(durationMin)} · {formatMad(priceMad)}</p>
          </div>
        </div>
      </Card>
      <div className="flex justify-center gap-3">
        <Button asChild size="lg"><Link href="/sessions">View in sessions</Link></Button>
        <Button asChild variant="secondary" size="lg"><Link href="/dashboard">Back to dashboard</Link></Button>
      </div>
    </motion.div>
  );
}
```

- [ ] **Step 3: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(booking): step 4 (confirm) with auto-assignment preview + success screen"
```

---

## Task 9 — `BookingWizard` orchestrator with URL-synced state

**Files:**
- Create: `src/components/employee/booking/booking-wizard.tsx`

- [ ] **Step 1: Create `src/components/employee/booking/booking-wizard.tsx`**

```tsx
"use client";
import { useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { BookingProgress } from "./booking-progress";
import { BookingSummaryChip, type WizardState } from "./booking-summary-chip";
import { StepOffice } from "./step-office";
import { StepDuration } from "./step-duration";
import { StepWhen } from "./step-when";
import { StepConfirm, type AssignedTherapist } from "./step-confirm";
import { StepSuccess } from "./step-success";
import { combineDateAndSlot } from "@/lib/booking";

type StepNum = 1 | 2 | 3 | 4 | 5; // 5 = success

const initialState: Omit<WizardState, "officeAddress"> = {
  durationMin: null,
  scheduledAt: null,
  therapist: null,
};

export function BookingWizard({
  companyName, officeAddress,
}: { companyName: string; officeAddress: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const stepFromUrl = Number(params.get("step") ?? "1");
  const [step, setStep] = useState<StepNum>(
    [1, 2, 3, 4, 5].includes(stepFromUrl) ? (stepFromUrl as StepNum) : 1
  );
  const [state, setState] = useState({ ...initialState });
  const [whenSel, setWhenSel] = useState<{ date: Date | null; time: string | null }>({ date: null, time: null });

  const goTo = useCallback((next: StepNum) => {
    setStep(next);
    router.replace(`/book?step=${next}`, { scroll: false });
  }, [router]);

  const wizardState: WizardState = {
    officeAddress,
    durationMin: state.durationMin,
    scheduledAt: state.scheduledAt,
    therapist: state.therapist,
  };

  function setDuration(d: 30 | 60) { setState(s => ({ ...s, durationMin: d })); }
  function setWhen(v: { date: Date | null; time: string | null }) {
    setWhenSel(v);
    if (v.date && v.time) {
      setState(s => ({ ...s, scheduledAt: combineDateAndSlot(v.date!, v.time!) }));
    } else {
      setState(s => ({ ...s, scheduledAt: null }));
    }
  }
  function setTherapist(t: AssignedTherapist) {
    setState(s => ({ ...s, therapist: t }));
  }
  function onBooked(_b: { id: string }, t: AssignedTherapist) {
    setState(s => ({ ...s, therapist: t }));
    goTo(5);
  }

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
      <div className="max-w-2xl space-y-8 w-full">
        {step !== 5 && <BookingProgress step={step as 1 | 2 | 3 | 4} />}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === 1 && (
              <StepOffice
                companyName={companyName}
                officeAddress={officeAddress}
                onContinue={() => goTo(2)}
              />
            )}
            {step === 2 && (
              <StepDuration
                value={state.durationMin}
                onChange={setDuration}
                onBack={() => goTo(1)}
                onContinue={() => goTo(3)}
              />
            )}
            {step === 3 && (
              <StepWhen
                value={whenSel}
                onChange={setWhen}
                onBack={() => goTo(2)}
                onContinue={() => goTo(4)}
              />
            )}
            {step === 4 && state.scheduledAt && state.durationMin && (
              <StepConfirm
                officeAddress={officeAddress}
                scheduledAt={state.scheduledAt}
                durationMin={state.durationMin}
                onBack={() => goTo(3)}
                onTherapistResolved={setTherapist}
                onBooked={onBooked}
              />
            )}
            {step === 5 && state.scheduledAt && state.durationMin && state.therapist && (
              <StepSuccess
                scheduledAt={state.scheduledAt}
                durationMin={state.durationMin}
                therapist={state.therapist}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <BookingSummaryChip state={wizardState} />
    </div>
  );
}
```

- [ ] **Step 2: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(booking): wizard orchestrator with URL-synced steps + motion transitions"
```

---

## Task 10 — `/book` page + visual verification

**Files:**
- Create: `src/app/(employee)/book/page.tsx`

- [ ] **Step 1: Create `src/app/(employee)/book/page.tsx`**

```tsx
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { BookingWizard } from "@/components/employee/booking/booking-wizard";

export const metadata = { title: "Book a massage — Golden Hands" };

export default async function BookPage() {
  const user = await requireUser();
  const company = await prisma.company.findUnique({ where: { id: user.companyId } });
  if (!company) redirect("/dashboard");
  return (
    <div className="max-w-6xl mx-auto">
      <BookingWizard companyName={company.name} officeAddress={company.officeAddress} />
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: End-to-end booking flow via curl**

```bash
nohup npm run dev > .dev.log 2>&1 &
DEV_PID=$!
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
  if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ | grep -q 200; then break; fi
  sleep 1
done
sleep 2

COOKIE=$(mktemp)
curl -s -c "$COOKIE" -X POST http://localhost:3000/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{"email":"sara@atlaslabs.co","password":"demo"}' > /dev/null

# 1. /book page renders
echo "Test 1 — /book page renders:"
curl -s -b "$COOKIE" http://localhost:3000/book | grep -c "Your office"

# 2. Availability API returns slots for a near-future date
FUTURE_DATE=$(date -d "+3 days" +%Y-%m-%d 2>/dev/null || date -v+3d +%Y-%m-%d)
echo "Test 2 — /api/availability?date=$FUTURE_DATE:"
curl -s "http://localhost:3000/api/availability?date=$FUTURE_DATE" | head -c 200
echo

# 3. Preview assignment for a known seed slot
SLOT_JSON=$(curl -s "http://localhost:3000/api/availability?date=$FUTURE_DATE")
SLOT_TIME=$(echo "$SLOT_JSON" | grep -oE '"time":"[0-9:]+"' | head -1 | cut -d'"' -f4)
if [ -n "$SLOT_TIME" ]; then
  echo "Test 3 — POST /api/bookings/preview for $FUTURE_DATE $SLOT_TIME:"
  curl -s -b "$COOKIE" -X POST http://localhost:3000/api/bookings/preview \
    -H "Content-Type: application/json" \
    -d "{\"scheduledAt\":\"${FUTURE_DATE}T${SLOT_TIME}:00.000Z\",\"durationMin\":30}" | head -c 300
  echo

  # 4. Actually book it
  echo "Test 4 — POST /api/bookings:"
  curl -s -b "$COOKIE" -X POST http://localhost:3000/api/bookings \
    -H "Content-Type: application/json" \
    -d "{\"scheduledAt\":\"${FUTURE_DATE}T${SLOT_TIME}:00.000Z\",\"durationMin\":30}" | head -c 300
  echo

  # 5. The booking shows up in /sessions
  echo "Test 5 — /sessions shows new booking (status should be in 'upcoming'):"
  curl -s -b "$COOKIE" http://localhost:3000/sessions | grep -c "Upcoming"
else
  echo "Tests 3-5 skipped — no free slot found on $FUTURE_DATE in the seed window."
fi

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE"
```

Expected: Test 1 returns >= 1. Test 2 returns valid JSON with `"slots":` array. Tests 3 and 4 each return `"therapist":` / `"booking":` JSON. Test 5 returns >= 1 (the Upcoming tab is in the page).

If `date -d "+3 days"` fails (some Windows bash variants), substitute the relevant date manually.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(employee): /book page wires the booking wizard end-to-end"
```

---

## Task 11 — Phase 3 acceptance gate

- [ ] **Step 1: Full verification suite**

```bash
npm run typecheck
npm test
npm run lint
npm run build 2>&1 | tail -40
```

Expected: typecheck zero. Tests: 31 (P2) + 4 (booking) + 3 (availability) + 5 (bookings) = ~43 passing. Lint clean. Build succeeds and the route table includes `/book`, `/api/availability`, `/api/bookings`, `/api/bookings/preview`.

- [ ] **Step 2: End-to-end acceptance via curl**

```bash
nohup npm run dev > .dev.log 2>&1 &
DEV_PID=$!
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
  if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ | grep -q 200; then break; fi
  sleep 1
done
sleep 2

COOKIE=$(mktemp)
curl -s -c "$COOKIE" -X POST http://localhost:3000/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{"email":"sara@atlaslabs.co","password":"demo"}' > /dev/null

# /book renders step 1 by default
echo "Step 1 default render:"
curl -s -b "$COOKIE" http://localhost:3000/book | grep -c "Your office"

# /book?step=2 starts at duration (URL-synced state)
echo "Step 2 from URL:"
curl -s -b "$COOKIE" "http://localhost:3000/book?step=2" | grep -c "How long"

# Forbidden vocab in /book
echo "Forbidden vocab on /book:"
ALL=$(mktemp)
for url in /book "/book?step=2" "/book?step=3" "/book?step=4"; do
  curl -s -b "$COOKIE" "http://localhost:3000$url" >> "$ALL"
done
for term in "wellness center" "Swedish" "deep tissue" "at home" "find a therapist near you" "massage type" "choose your massage"; do
  cnt=$(grep -i -o "$term" "$ALL" | wc -l)
  echo "  '$term': $cnt"
done

# End-to-end booking still works (re-run the Task 10 flow)
FUTURE_DATE=$(date -d "+5 days" +%Y-%m-%d 2>/dev/null || date -v+5d +%Y-%m-%d)
SLOT_JSON=$(curl -s "http://localhost:3000/api/availability?date=$FUTURE_DATE")
SLOT_TIME=$(echo "$SLOT_JSON" | grep -oE '"time":"[0-9:]+"' | head -1 | cut -d'"' -f4)
if [ -n "$SLOT_TIME" ]; then
  RESP=$(curl -s -b "$COOKIE" -X POST http://localhost:3000/api/bookings \
    -H "Content-Type: application/json" \
    -d "{\"scheduledAt\":\"${FUTURE_DATE}T${SLOT_TIME}:00.000Z\",\"durationMin\":60}")
  echo "Booking POST:"
  echo "$RESP" | head -c 300
fi

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE" "$ALL"
```

Every forbidden term must show 0. The booking POST must include `"booking":` with `"status":"CONFIRMED"`, `"durationMin":60`, `"priceMad":300`.

- [ ] **Step 3: Commit + tag**

```bash
git add -A
git commit -m "docs: Phase 3 acceptance verification" --allow-empty
git tag phase-3-complete
git log --oneline | head -25
git tag --list
```

---

## Self-review (by plan author)

**Spec coverage (Phase 3):**

| Spec section | Task(s) |
|---|---|
| §5 Service catalog (30/60 min, 180/300 MAD) | Task 3 (booking POST validates exact pairs + computes price) |
| §6 Mock services (mock latency) | Tasks 2, 3 use `mockLatency()` |
| §8 `/book` 4-step wizard with `AnimatePresence` slide+fade + `?step=N` | Tasks 5-9 (steps + orchestrator) |
| §8 Step 1 office confirmation | Task 5 |
| §8 Step 2 30/60 picker | Task 5 |
| §8 Step 3 14-day calendar (weekdays) + slot grid (available vs taken) | Tasks 6, 7 |
| §8 Step 4 summary card with auto-assigned therapist | Tasks 3, 8 |
| §8 Therapist auto-assigned (highest rating, tie → least bookings this week) | Tasks 1, 3 |
| §8 POST → success state with confetti-style entrance + "View in sessions" link | Task 8 (StepSuccess uses spring-scale check icon + motion entrance) |
| §11 Wording lock-in (Book a Massage, Your office, How long?, When?, Confirm) | Hard-coded in Tasks 5, 7, 8 |

**Out-of-phase sections (deferred):** Admin (Phase 4), Real Stripe / AI chat / mobile polish (Phase 5).

**Placeholder scan:** No "TBD" / "TODO" / "fill in" / "similar to Task N". Every code step includes full code.

**Type / method consistency:**
- `Candidate` type (Task 1) used in `autoAssign` (Task 3) — match.
- `pickTherapist`, `startOfWeek`, `combineDateAndSlot` (Task 1) — used in Task 3 (`autoAssign`) and Task 9 (`combineDateAndSlot`).
- `Slot` type (Task 6) exported from `slot-grid.tsx` and used in `step-when.tsx` (Task 7).
- `WizardState` (Task 4) exported from `booking-summary-chip.tsx`, used in `booking-wizard.tsx` (Task 9). The component owns its own `useState` and builds the chip prop from the slice.
- `AssignedTherapist` (Task 8) exported from `step-confirm.tsx`, used in `booking-wizard.tsx` (Task 9). Same field shape as the API response.
- `apiGet`/`apiPost` (Phase 2 Task 1) used in step-when (Task 7) and step-confirm (Task 8).

**Forbidden vocabulary scan:** No "wellness center", "spa", "Swedish", "deep tissue", "at home", "find a therapist near you", "massage type", or "choose your massage" in any code step. Step 1 uses "Your office" / "Workplace" — never "At the office" prefix. Step 2 uses "How long?" / "30 min" / "60 min" — no specialty names.

**Auto-assignment edge case:** If two therapists tie on rating AND week-bookings, the picker breaks the tie by ascending id (deterministic). Tested explicitly in Task 1.

**Date / timezone:** Availabilities are seeded with `setHours(0, 0, 0, 0)` (local midnight) in Phase 1's seed. The API filters by `dayStart`/`dayEnd` derived from `"YYYY-MM-DDT00:00:00.000Z"` (UTC midnight). On systems where local midnight ≠ UTC midnight, the filter may include or exclude the day by ~24h. For the demo on Casablanca local time, this is acceptable — but worth flagging if the project moves to a non-UTC-friendly timezone. Phase 5 polish can switch the seed to UTC midnight if needed.

---

## Acceptance criteria (Phase 3)

After `npm run db:reset && npm run dev`, signed in as `sara@atlaslabs.co`:

1. **`/book`** renders Step 1 by default with the user's office name and address ("Atlas Labs", "Boulevard Anfa, Casablanca").
2. Clicking **Continue** advances to Step 2 with `?step=2` in the URL.
3. Step 2 shows two large cards: 30 min (180 MAD) and 60 min (300 MAD). Picking one and Continue advances to Step 3.
4. Step 3 shows a 14-day strip (weekdays selectable, weekends grayed). Picking a day fetches slots from `/api/availability` and renders a 3- or 4-col grid. Available slots are lavender; taken slots are muted-rose strikethrough. Picking a slot enables Continue.
5. Step 4 fetches `/api/bookings/preview` and displays the auto-assigned therapist (avatar + name). The summary lists date/time/duration/office/price.
6. Clicking **Book — N MAD** calls `/api/bookings`, a new row appears in the DB, the wizard transitions to a success screen with the spring-animated checkmark and "View in sessions" / "Back to dashboard" buttons.
7. The new booking appears in `/sessions` under Upcoming and in the dashboard's "Upcoming session" card.
8. Browser Back from Step N goes to Step N-1 (URL-synced state).
9. The auto-assignment respects the rule: tested via direct API call returning a high-rated therapist.
10. `npm run typecheck`, `npm test` (~43 tests), `npm run lint`, and `npm run build` all pass.
11. Forbidden-vocabulary scan across all 4 step views returns zero matches.
12. Tag `phase-3-complete` exists.

---

**End of Phase 3 plan.** Phase 4 (Admin shell) and Phase 5 (Assistant chat + Checkout + polish) follow.
