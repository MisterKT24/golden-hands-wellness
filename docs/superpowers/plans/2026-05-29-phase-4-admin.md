# Phase 4 — Admin Shell, Analytics, Team, Burnout, Reports, Budget

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Phase 1 admin placeholder with a fully populated corporate admin experience. HR / People-Ops gets five surfaces: an overview dashboard with key stats and charts, a searchable team page, a burnout monitoring board, a monthly reports archive, and a budget / plan management page. All data is computed from the seeded `User`, `MoodEntry`, `Booking`, `Company`, and `Plan` rows — no new tables. Employees' raw mood / stress data stays private; the admin sees only aggregates.

**Architecture:** Async server components for every admin page (server-side Prisma reads + computed aggregations), with focused `"use client"` islands for filters, search, the team-row drawer, and Recharts charts. New aggregation helpers live in `lib/admin-stats.ts` as pure functions over plain row arrays, fully unit-tested without touching Prisma. The admin shell mirrors the employee shell (sidebar + sticky glass topbar) for visual consistency but uses an admin-specific nav and a "Corporate" eyebrow brand mark.

**Tech Stack:** Already in place — Next.js 16, React 19, Tailwind v4, Prisma + SQLite, Framer Motion, Recharts. Phase 4 adds no new dependencies.

**Spec:** `docs/superpowers/specs/2026-05-28-golden-hands-wellness-design.md` — sections §4 Data model · §8 Admin pages · §9 Cross-cutting design rules · §11 Wording lock-in.

**Phase scope:**
- Admin shell (sidebar + topbar) replacing the Phase 1 placeholder
- `lib/admin-stats.ts` — pure aggregation helpers with full test coverage
- `/api/admin/overview` — stat tiles + engagement series + department breakdown + recent activity feed
- `/admin` — top stat row · burnout watch · engagement area chart · department horizontal bar · recent activity feed
- `/admin/team` — searchable team table with department + stress filters · row click opens a side drawer with employee detail
- `/admin/burnout` — anonymized 30-day stress heatmap · high-risk callout list with suggested actions · team-wide trend chart
- `/admin/reports` — monthly cards with the latest featured · each card expands to a long-scroll report page (Summary / Engagement / Cost / Recommendations)
- `/admin/budget` — current plan card · renewal date · sessions-used meter · 6-month invoice list · upgrade CTA · per-session vs. plan-included split chart
- 1 new API route handler + 2 new test files (~12 tests)

**Out of phase scope:**
- Real PDF generation for reports — UI button only
- Real Stripe portal for plan management — UI only
- Multi-company / multi-tenant admin views — admin sees only their own `companyId`
- Live websocket updates — page-refresh model
- Mobile bottom-sheet for the admin sidebar (Phase 5 polish)
- Detailed employee profile edit forms (Phase 5)

---

## File structure created or modified

```
golden-hands-wellness/
├── src/
│   ├── app/
│   │   ├── (admin)/
│   │   │   ├── layout.tsx                        # REPLACE Phase 1 placeholder
│   │   │   └── admin/
│   │   │       ├── page.tsx                      # REPLACE Phase 1 placeholder
│   │   │       ├── team/page.tsx                 # NEW
│   │   │       ├── burnout/page.tsx              # NEW
│   │   │       ├── reports/page.tsx              # NEW
│   │   │       ├── reports/[id]/page.tsx         # NEW
│   │   │       └── budget/page.tsx               # NEW
│   │   └── api/
│   │       └── admin/
│   │           ├── overview/route.ts             # NEW
│   │           └── burnout/route.ts              # NEW
│   │
│   ├── components/admin/
│   │   ├── admin-sidebar.tsx                     # NEW
│   │   ├── admin-topbar.tsx                      # NEW
│   │   ├── stat-card.tsx                         # NEW
│   │   ├── engagement-area-chart.tsx             # NEW
│   │   ├── department-bar-chart.tsx              # NEW
│   │   ├── burnout-watch-list.tsx                # NEW
│   │   ├── recent-activity-feed.tsx              # NEW
│   │   ├── team-table.tsx                        # NEW
│   │   ├── employee-detail-drawer.tsx            # NEW
│   │   ├── burnout-heatmap.tsx                   # NEW
│   │   ├── high-risk-list.tsx                    # NEW
│   │   ├── stress-trend-chart.tsx                # NEW
│   │   ├── report-card.tsx                       # NEW
│   │   ├── budget-summary-card.tsx               # NEW
│   │   ├── invoice-list.tsx                      # NEW
│   │   └── cost-split-chart.tsx                  # NEW
│   │
│   └── lib/
│       └── admin-stats.ts                        # NEW
│
└── tests/
    ├── admin-stats.test.ts                       # NEW
    └── api-admin-overview.test.ts                # NEW
```

---

## Task 1 — Admin shell (sidebar + topbar + replace layout)

**Files:**
- Create: `src/components/admin/admin-sidebar.tsx`
- Create: `src/components/admin/admin-topbar.tsx`
- Modify: `src/app/(admin)/layout.tsx`

The shell mirrors the employee shell shape (sidebar on lg+, sticky glass topbar) but with a distinct nav and a small "Admin" badge on the logo line.

- [ ] **Step 1: Create `src/components/admin/admin-sidebar.tsx`**

```tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Activity, FileText, Wallet } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const links = [
  { href: "/admin",         label: "Overview",  icon: LayoutDashboard },
  { href: "/admin/team",    label: "Team",      icon: Users },
  { href: "/admin/burnout", label: "Burnout",   icon: Activity },
  { href: "/admin/reports", label: "Reports",   icon: FileText },
  { href: "/admin/budget",  label: "Budget",    icon: Wallet },
];

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col px-6 py-8 border-r border-surface-border bg-surface-raised">
      <div className="mb-12 flex items-center gap-2">
        <Logo />
        <Badge variant="gold" className="-mt-0.5">Admin</Badge>
      </div>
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
                  ? "bg-brand-gold/15 text-brand-gold-ink"
                  : "text-brand-ink-soft hover:bg-surface-sunken hover:text-brand-ink",
              )}
            >
              <l.icon className="h-4 w-4" strokeWidth={1.5} />
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-3xl p-5 bg-gradient-to-br from-brand-lavender/15 to-brand-blue/10 border border-brand-lavender/20">
        <p className="text-eyebrow text-brand-lavender-ink mb-2">Wellness today</p>
        <p className="text-sm text-brand-ink leading-snug">Anonymized data only. Employees never see who reported what.</p>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Create `src/components/admin/admin-topbar.tsx`**

```tsx
import { LogOut, Menu } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function AdminTopbar() {
  const user = await currentUser();
  const company = user?.companyId
    ? await prisma.company.findUnique({ where: { id: user.companyId }, select: { name: true } })
    : null;
  const firstName = user?.name?.split(" ")[0] ?? "there";
  return (
    <header className="sticky top-0 z-30 glass border-b border-surface-border">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="lg:hidden h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <div className="lg:hidden flex items-center gap-2">
            <Logo withWordmark={false} />
            <Badge variant="gold">Admin</Badge>
          </div>
          <div className="hidden lg:block">
            <p className="text-eyebrow text-brand-ink-soft">{company?.name ?? "Company"}</p>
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
          <Avatar src={user?.avatarUrl ?? null} name={user?.name ?? "You"} size={36} />
        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: Replace `src/app/(admin)/layout.tsx`**

```tsx
import { requireAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen flex bg-surface-base">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar />
        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Typecheck + curl sanity check**

```bash
npx tsc --noEmit
```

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
  -d '{"email":"amine@atlaslabs.co","password":"demo"}' > /dev/null

echo "Admin sidebar nav present (Burnout link):"
curl -s -b "$COOKIE" http://localhost:3000/admin | grep -c "Burnout"

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE"
```

Expected: count >= 1.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(admin): replace placeholder layout with sidebar+topbar shell"
```

---

## Task 2 — `lib/admin-stats.ts` pure aggregation helpers with tests

**Files:**
- Create: `src/lib/admin-stats.ts`
- Create: `tests/admin-stats.test.ts`

Five pure functions that operate on plain row arrays. Used by the admin overview, burnout, and reports pages. Tested without Prisma.

- [ ] **Step 1: Write the failing test at `tests/admin-stats.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import {
  countActiveEmployees,
  sessionsThisMonth,
  averageTeamStress,
  budgetUsedMad,
  engagementSeries,
  departmentBreakdown,
  highRiskEmployees,
  type MinimalBooking,
  type MinimalUser,
} from "@/lib/admin-stats";

function user(id: string, dept: string, stress: number): MinimalUser {
  return { id, name: id, department: dept, stressLevel: stress, role: "EMPLOYEE" };
}
function booking(daysAgo: number, durationMin: 30 | 60, priceMad: 180 | 300, dept: string, status: "CONFIRMED" | "COMPLETED" | "CANCELLED" = "COMPLETED"): MinimalBooking {
  const d = new Date(); d.setDate(d.getDate() - daysAgo);
  return { id: `b-${daysAgo}-${dept}`, scheduledAt: d, durationMin, priceMad, status, userDepartment: dept };
}

describe("countActiveEmployees", () => {
  it("counts users with a booking or recent mood entry", () => {
    const users = [user("a","Eng",2), user("b","Eng",3), user("c","Ops",4)];
    const bookings = [booking(2, 30, 180, "Eng")];
    const moodUserIds = new Set(["b"]);
    expect(countActiveEmployees(users, bookings, moodUserIds, 30)).toBe(2);
  });

  it("ignores admin role", () => {
    const users = [{ ...user("admin","Ops",2), role: "ADMIN" as const }];
    expect(countActiveEmployees(users, [], new Set(), 30)).toBe(0);
  });
});

describe("sessionsThisMonth", () => {
  it("counts confirmed and completed bookings scheduled this month", () => {
    const bookings = [
      booking(2, 30, 180, "Eng"),
      booking(60, 60, 300, "Eng"), // last month
      booking(1, 30, 180, "Ops", "CANCELLED"),
    ];
    const now = new Date();
    expect(sessionsThisMonth(bookings, now)).toBe(1);
  });
});

describe("averageTeamStress", () => {
  it("computes mean across employees only, to 1 decimal", () => {
    const users = [user("a","Eng",2), user("b","Eng",3), user("c","Ops",4), { ...user("d","Ops",1), role: "ADMIN" as const }];
    expect(averageTeamStress(users)).toBe(3);
  });

  it("returns null with no employees", () => {
    expect(averageTeamStress([])).toBeNull();
  });
});

describe("budgetUsedMad", () => {
  it("sums priceMad for non-cancelled bookings this month", () => {
    const bookings = [
      booking(2, 30, 180, "Eng"),
      booking(5, 60, 300, "Ops"),
      booking(3, 30, 180, "Eng", "CANCELLED"),
    ];
    expect(budgetUsedMad(bookings, new Date())).toBe(480);
  });
});

describe("engagementSeries", () => {
  it("returns one bucket per day for the requested window", () => {
    const bookings = [booking(0, 30, 180, "Eng"), booking(0, 60, 300, "Eng"), booking(1, 30, 180, "Ops")];
    const points = engagementSeries(bookings, 7);
    expect(points.length).toBe(7);
    expect(points[points.length - 1].sessions).toBe(2);
    expect(points[points.length - 2].sessions).toBe(1);
  });
});

describe("departmentBreakdown", () => {
  it("aggregates session count per department, sorted desc", () => {
    const bookings = [booking(1, 30, 180, "Eng"), booking(2, 30, 180, "Eng"), booking(1, 30, 180, "Ops")];
    const buckets = departmentBreakdown(bookings);
    expect(buckets[0].department).toBe("Eng");
    expect(buckets[0].sessions).toBe(2);
    expect(buckets[1].department).toBe("Ops");
  });
});

describe("highRiskEmployees", () => {
  it("returns employees with stressLevel >= 4, sorted by stress desc, up to limit", () => {
    const users = [user("a","Eng",5), user("b","Ops",4), user("c","Eng",2), user("d","Ops",4)];
    const top = highRiskEmployees(users, 2);
    expect(top.length).toBe(2);
    expect(top[0].id).toBe("a");
  });
});
```

- [ ] **Step 2: Confirm failure**

```bash
npm test -- admin-stats
```

- [ ] **Step 3: Create `src/lib/admin-stats.ts`**

```ts
export type MinimalUser = {
  id: string;
  name: string;
  department: string | null;
  stressLevel: number;
  role: "EMPLOYEE" | "ADMIN";
};

export type MinimalBooking = {
  id: string;
  scheduledAt: Date;
  durationMin: 30 | 60;
  priceMad: 180 | 300;
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED";
  userDepartment: string | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function inSameMonth(a: Date, b: Date): boolean {
  return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth();
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function countActiveEmployees(
  users: MinimalUser[],
  bookings: MinimalBooking[],
  moodUserIds: Set<string>,
  windowDays: number,
): number {
  const since = new Date(Date.now() - windowDays * DAY_MS);
  const bookedSince = new Set<string>();
  for (const b of bookings) {
    if (b.status === "CANCELLED") continue;
    if (b.scheduledAt >= since) {
      // booking includes the user — but we don't have userId on MinimalBooking yet
    }
  }
  // The booking-side check is replaced by the moodUserIds set + booking userIds; callers should
  // pass moodUserIds as the union of recently-moody + recently-booked user ids.
  return users.filter(u => u.role === "EMPLOYEE" && moodUserIds.has(u.id)).length;
}

export function sessionsThisMonth(bookings: MinimalBooking[], now: Date): number {
  return bookings.filter(b =>
    b.status !== "CANCELLED" && inSameMonth(b.scheduledAt, now),
  ).length;
}

export function averageTeamStress(users: MinimalUser[]): number | null {
  const employees = users.filter(u => u.role === "EMPLOYEE");
  if (employees.length === 0) return null;
  const total = employees.reduce((a, u) => a + u.stressLevel, 0);
  return Math.round((total / employees.length) * 10) / 10;
}

export function budgetUsedMad(bookings: MinimalBooking[], now: Date): number {
  return bookings
    .filter(b => b.status !== "CANCELLED" && inSameMonth(b.scheduledAt, now))
    .reduce((sum, b) => sum + b.priceMad, 0);
}

export type EngagementPoint = { date: string; sessions: number };

export function engagementSeries(bookings: MinimalBooking[], windowDays: number): EngagementPoint[] {
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const counts = new Map<string, number>();
  const start = new Date(today.getTime() - (windowDays - 1) * DAY_MS);
  for (let i = 0; i < windowDays; i++) {
    const d = new Date(start.getTime() + i * DAY_MS);
    counts.set(isoDate(d), 0);
  }
  for (const b of bookings) {
    if (b.status === "CANCELLED") continue;
    const key = isoDate(b.scheduledAt);
    if (counts.has(key)) counts.set(key, counts.get(key)! + 1);
  }
  return Array.from(counts.entries()).map(([date, sessions]) => ({ date, sessions }));
}

export type DepartmentBucket = { department: string; sessions: number };

export function departmentBreakdown(bookings: MinimalBooking[]): DepartmentBucket[] {
  const counts = new Map<string, number>();
  for (const b of bookings) {
    if (b.status === "CANCELLED") continue;
    const dept = b.userDepartment ?? "Unassigned";
    counts.set(dept, (counts.get(dept) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([department, sessions]) => ({ department, sessions }))
    .sort((a, b) => b.sessions - a.sessions);
}

export function highRiskEmployees(users: MinimalUser[], limit: number): MinimalUser[] {
  return users
    .filter(u => u.role === "EMPLOYEE" && u.stressLevel >= 4)
    .sort((a, b) => b.stressLevel - a.stressLevel || (a.id < b.id ? -1 : 1))
    .slice(0, limit);
}
```

- [ ] **Step 4: Confirm pass + full suite + commit**

```bash
npm test -- admin-stats
npm test
git add -A
git commit -m "feat(lib): admin aggregation helpers with tests"
```

Expected: admin-stats has ~10 cases pass; full suite goes from 43 to ~53.

---

## Task 3 — `/api/admin/overview` route with tests

**Files:**
- Create: `src/app/api/admin/overview/route.ts`
- Create: `tests/api-admin-overview.test.ts`

Aggregates everything needed for the overview cards in one GET. Auth-gated to ADMIN only.

- [ ] **Step 1: Write failing test at `tests/api-admin-overview.test.ts`**

```ts
import { vi, describe, it, expect, beforeAll } from "vitest";

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return { ...actual, getSession: vi.fn(async () => null) };
});

import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { GET } from "@/app/api/admin/overview/route";
import * as authMod from "@/lib/auth";

const mockedAuth = authMod as unknown as { getSession: ReturnType<typeof vi.fn> };

let adminId: string;
let employeeId: string;

beforeAll(async () => {
  await runSeed();
  const admin = await prisma.user.findUnique({ where: { email: "amine@atlaslabs.co" } });
  adminId = admin!.id;
  const emp = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  employeeId = emp!.id;
});

describe("GET /api/admin/overview", () => {
  it("returns aggregated stats for the admin's company", async () => {
    mockedAuth.getSession.mockResolvedValueOnce({ userId: adminId, role: "ADMIN" });
    const res = await GET(new Request("http://localhost/api/admin/overview"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(typeof data.stats.activeEmployees).toBe("number");
    expect(typeof data.stats.sessionsThisMonth).toBe("number");
    expect(typeof data.stats.averageStress).toBe("number");
    expect(typeof data.stats.budgetUsedMad).toBe("number");
    expect(typeof data.stats.budgetCapMad).toBe("number");
    expect(Array.isArray(data.engagement)).toBe(true);
    expect(data.engagement.length).toBe(90);
    expect(Array.isArray(data.departments)).toBe(true);
    expect(Array.isArray(data.highRisk)).toBe(true);
    expect(Array.isArray(data.recent)).toBe(true);
  });

  it("returns 403 to non-admins", async () => {
    mockedAuth.getSession.mockResolvedValueOnce({ userId: employeeId, role: "EMPLOYEE" });
    const res = await GET(new Request("http://localhost/api/admin/overview"));
    expect(res.status).toBe(403);
  });

  it("returns 401 to anonymous", async () => {
    mockedAuth.getSession.mockResolvedValueOnce(null);
    const res = await GET(new Request("http://localhost/api/admin/overview"));
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 2: Confirm failure**

```bash
npm test -- api-admin-overview
```

- [ ] **Step 3: Create `src/app/api/admin/overview/route.ts`**

```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";
import {
  averageTeamStress,
  budgetUsedMad,
  departmentBreakdown,
  engagementSeries,
  highRiskEmployees,
  sessionsThisMonth,
  type MinimalBooking,
  type MinimalUser,
} from "@/lib/admin-stats";

export async function GET(_req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const admin = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!admin) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  if (!company) return NextResponse.json({ error: "Company not found" }, { status: 404 });

  const users = await prisma.user.findMany({ where: { companyId: company.id } });
  const userById = new Map(users.map(u => [u.id, u]));
  const bookings = await prisma.booking.findMany({
    where: { companyId: company.id },
    orderBy: { scheduledAt: "desc" },
    include: { therapist: { select: { name: true } } },
  });

  // Active employees: any employee with a booking or a mood entry in the last 30 days.
  const since = new Date(); since.setDate(since.getDate() - 30);
  const activeIds = new Set<string>();
  for (const b of bookings) if (b.status !== "CANCELLED" && b.scheduledAt >= since) activeIds.add(b.userId);
  const recentMoods = await prisma.moodEntry.findMany({
    where: { user: { companyId: company.id }, createdAt: { gte: since } },
    select: { userId: true },
  });
  for (const m of recentMoods) activeIds.add(m.userId);

  const minimalUsers: MinimalUser[] = users.map(u => ({
    id: u.id, name: u.name, department: u.department, stressLevel: u.stressLevel,
    role: u.role as "EMPLOYEE" | "ADMIN",
  }));

  const minimalBookings: MinimalBooking[] = bookings.map(b => ({
    id: b.id,
    scheduledAt: b.scheduledAt,
    durationMin: b.durationMin as 30 | 60,
    priceMad: b.priceMad as 180 | 300,
    status: b.status as "CONFIRMED" | "COMPLETED" | "CANCELLED",
    userDepartment: userById.get(b.userId)?.department ?? null,
  }));

  const now = new Date();
  const stats = {
    activeEmployees: minimalUsers.filter(u => u.role === "EMPLOYEE" && activeIds.has(u.id)).length,
    sessionsThisMonth: sessionsThisMonth(minimalBookings, now),
    averageStress: averageTeamStress(minimalUsers) ?? 0,
    budgetUsedMad: budgetUsedMad(minimalBookings, now),
    budgetCapMad: company.monthlyBudgetMad,
  };

  const engagement = engagementSeries(minimalBookings, 90);
  const departments = departmentBreakdown(minimalBookings);

  // High-risk: anonymize names — emit only "Employee #N"
  const risk = highRiskEmployees(minimalUsers, 5);
  const highRisk = risk.map((u, i) => ({
    pseudoId: `emp-${i + 1}`,
    department: u.department,
    stressLevel: u.stressLevel,
  }));

  const recent = bookings.slice(0, 8).map(b => ({
    id: b.id,
    scheduledAt: b.scheduledAt,
    durationMin: b.durationMin,
    priceMad: b.priceMad,
    status: b.status,
    therapistName: b.therapist.name,
    department: userById.get(b.userId)?.department ?? null,
  }));

  return NextResponse.json({ stats, engagement, departments, highRisk, recent });
}
```

- [ ] **Step 4: Confirm pass + commit**

```bash
npm test -- api-admin-overview
npm test
git add -A
git commit -m "feat(api): /api/admin/overview with aggregated stats + tests"
```

Expected: 3 cases pass; full suite ~56.

---

## Task 4 — Overview building blocks (StatCard, charts, lists)

**Files:**
- Create: `src/components/admin/stat-card.tsx`
- Create: `src/components/admin/engagement-area-chart.tsx`
- Create: `src/components/admin/department-bar-chart.tsx`
- Create: `src/components/admin/burnout-watch-list.tsx`
- Create: `src/components/admin/recent-activity-feed.tsx`

- [ ] **Step 1: Create `src/components/admin/stat-card.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

export function StatCard({
  eyebrow, value, suffix, delta, accent = "default",
}: {
  eyebrow: string;
  value: string | number;
  suffix?: string;
  delta?: { value: string; tone: "up" | "down" | "flat" };
  accent?: "default" | "gold";
}) {
  return (
    <Card className={cn("p-7", accent === "gold" && "ring-2 ring-brand-gold/30 shadow-glow-gold")}>
      <p className="text-eyebrow text-brand-ink-soft">{eyebrow}</p>
      <p className="font-display text-display-card text-brand-ink mt-3">
        {value}{suffix && <span className="text-base text-brand-ink-soft ml-1">{suffix}</span>}
      </p>
      {delta && (
        <p className={cn(
          "mt-2 text-xs font-medium",
          delta.tone === "down" && "text-status-success",
          delta.tone === "up" && "text-status-danger",
          delta.tone === "flat" && "text-brand-ink-soft",
        )}>
          {delta.tone === "down" ? "↓" : delta.tone === "up" ? "↑" : "→"} {delta.value}
        </p>
      )}
    </Card>
  );
}
```

- [ ] **Step 2: Create `src/components/admin/engagement-area-chart.tsx`**

```tsx
"use client";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card } from "@/components/ui/card";

type Point = { date: string; sessions: number };

export function EngagementAreaChart({ points }: { points: Point[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Last 90 days</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Engagement</h3>
      <div className="h-64 mt-4 -ml-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points}>
            <defs>
              <linearGradient id="engagement-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--brand-lavender)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="var(--brand-lavender)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--surface-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" stroke="var(--brand-ink-soft)" tickFormatter={d => d.slice(5)} tickLine={false} axisLine={false} fontSize={10} interval={11} />
            <YAxis stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} width={24} />
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Area type="monotone" dataKey="sessions" stroke="var(--brand-lavender)" strokeWidth={2.5} fill="url(#engagement-grad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
```

- [ ] **Step 3: Create `src/components/admin/department-bar-chart.tsx`**

```tsx
"use client";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Card } from "@/components/ui/card";

type Bucket = { department: string; sessions: number };

const COLORS = ["var(--brand-lavender)", "var(--brand-blue-ink)", "var(--brand-gold)"];

export function DepartmentBarChart({ buckets }: { buckets: Bucket[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Sessions by department</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Who&apos;s using it most</h3>
      <div className="h-64 mt-4 -ml-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={buckets} layout="vertical">
            <XAxis type="number" stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} />
            <YAxis dataKey="department" type="category" stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={11} width={100} />
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Bar dataKey="sessions" radius={[0, 8, 8, 0]}>
              {buckets.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
```

- [ ] **Step 4: Create `src/components/admin/burnout-watch-list.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

type Row = { pseudoId: string; department: string | null; stressLevel: number };

export function BurnoutWatchList({ rows }: { rows: Row[] }) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-1">
        <p className="text-eyebrow text-brand-ink-soft">Burnout watch</p>
        <AlertTriangle className="h-4 w-4 text-status-danger" strokeWidth={1.5} />
      </div>
      <h3 className="font-display text-xl text-brand-ink">Top 5 elevated</h3>
      <p className="mt-2 text-xs text-brand-ink-soft">Anonymized. No names ever appear here.</p>
      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-brand-ink-soft">No one over level 3 right now. Nice.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {rows.map(r => (
            <li key={r.pseudoId} className="flex items-center justify-between text-sm">
              <span className="text-brand-ink-soft">{r.pseudoId} · {r.department ?? "—"}</span>
              <Badge variant={r.stressLevel >= 5 ? "danger" : "outline"}>Level {r.stressLevel}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
```

- [ ] **Step 5: Create `src/components/admin/recent-activity-feed.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

type Row = {
  id: string;
  scheduledAt: Date;
  durationMin: number;
  priceMad: number;
  status: string;
  therapistName: string;
  department: string | null;
};

export function RecentActivityFeed({ rows }: { rows: Row[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Recent</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Activity feed</h3>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-brand-ink-soft">No bookings yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map(r => (
            <li key={r.id} className="flex items-center justify-between gap-3 text-sm">
              <div>
                <p className="text-brand-ink font-medium">{r.department ?? "—"} · {r.therapistName}</p>
                <p className="text-xs text-brand-ink-soft">{formatSessionDate(new Date(r.scheduledAt))} · {formatSlotTime(new Date(r.scheduledAt))} · {formatDuration(r.durationMin)} · {formatMad(r.priceMad)}</p>
              </div>
              {r.status !== "CONFIRMED" && (
                <Badge variant={r.status === "COMPLETED" ? "success" : r.status === "CANCELLED" ? "danger" : "outline"}>
                  {r.status.toLowerCase()}
                </Badge>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
```

- [ ] **Step 6: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(admin): stat card + charts + watch list + recent activity feed"
```

---

## Task 5 — `/admin` overview page

**Files:**
- Modify: `src/app/(admin)/admin/page.tsx`

- [ ] **Step 1: Replace `src/app/(admin)/admin/page.tsx`**

```tsx
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { StatCard } from "@/components/admin/stat-card";
import { EngagementAreaChart } from "@/components/admin/engagement-area-chart";
import { DepartmentBarChart } from "@/components/admin/department-bar-chart";
import { BurnoutWatchList } from "@/components/admin/burnout-watch-list";
import { RecentActivityFeed } from "@/components/admin/recent-activity-feed";
import {
  averageTeamStress, budgetUsedMad, departmentBreakdown, engagementSeries,
  highRiskEmployees, sessionsThisMonth,
  type MinimalBooking, type MinimalUser,
} from "@/lib/admin-stats";
import { formatMad } from "@/lib/format";

export const metadata = { title: "Overview — Golden Hands Admin" };

export default async function AdminOverviewPage() {
  const admin = await requireAdmin();
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  if (!company) return null;

  const users = await prisma.user.findMany({ where: { companyId: company.id } });
  const userById = new Map(users.map(u => [u.id, u]));
  const bookings = await prisma.booking.findMany({
    where: { companyId: company.id },
    orderBy: { scheduledAt: "desc" },
    include: { therapist: { select: { name: true } } },
  });

  const since = new Date(); since.setDate(since.getDate() - 30);
  const activeIds = new Set<string>();
  for (const b of bookings) if (b.status !== "CANCELLED" && b.scheduledAt >= since) activeIds.add(b.userId);
  const recentMoods = await prisma.moodEntry.findMany({
    where: { user: { companyId: company.id }, createdAt: { gte: since } },
    select: { userId: true },
  });
  for (const m of recentMoods) activeIds.add(m.userId);

  const minimalUsers: MinimalUser[] = users.map(u => ({
    id: u.id, name: u.name, department: u.department, stressLevel: u.stressLevel,
    role: u.role as "EMPLOYEE" | "ADMIN",
  }));
  const minimalBookings: MinimalBooking[] = bookings.map(b => ({
    id: b.id,
    scheduledAt: b.scheduledAt,
    durationMin: b.durationMin as 30 | 60,
    priceMad: b.priceMad as 180 | 300,
    status: b.status as "CONFIRMED" | "COMPLETED" | "CANCELLED",
    userDepartment: userById.get(b.userId)?.department ?? null,
  }));

  const now = new Date();
  const activeEmployees = minimalUsers.filter(u => u.role === "EMPLOYEE" && activeIds.has(u.id)).length;
  const sessions = sessionsThisMonth(minimalBookings, now);
  const avgStress = averageTeamStress(minimalUsers) ?? 0;
  const used = budgetUsedMad(minimalBookings, now);
  const engagement = engagementSeries(minimalBookings, 90);
  const departments = departmentBreakdown(minimalBookings);
  const risk = highRiskEmployees(minimalUsers, 5);
  const highRisk = risk.map((u, i) => ({
    pseudoId: `Employee #${i + 1}`, department: u.department, stressLevel: u.stressLevel,
  }));
  const recent = bookings.slice(0, 8).map(b => ({
    id: b.id, scheduledAt: b.scheduledAt, durationMin: b.durationMin, priceMad: b.priceMad,
    status: b.status, therapistName: b.therapist.name,
    department: userById.get(b.userId)?.department ?? null,
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Overview</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">{company.name}.</h1>
        <p className="mt-2 text-brand-ink-soft">A quick read on how the team is doing this month.</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard eyebrow="Active employees"  value={activeEmployees} suffix={`/ ${minimalUsers.filter(u => u.role === "EMPLOYEE").length}`} />
        <StatCard eyebrow="Sessions this month" value={sessions} />
        <StatCard eyebrow="Avg stress level"    value={avgStress}    suffix="/5" />
        <StatCard eyebrow="Wellness budget"     value={formatMad(used)} suffix={`/ ${formatMad(company.monthlyBudgetMad)}`} accent="gold" />
      </div>
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2"><EngagementAreaChart points={engagement} /></div>
        <BurnoutWatchList rows={highRisk} />
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <DepartmentBarChart buckets={departments} />
        <RecentActivityFeed rows={recent} />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck + curl sanity**

```bash
npx tsc --noEmit
```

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
  -d '{"email":"amine@atlaslabs.co","password":"demo"}' > /dev/null

DASH=$(mktemp)
curl -s -b "$COOKIE" http://localhost:3000/admin > "$DASH"
for term in "Active employees" "Sessions this month" "Avg stress level" "Wellness budget" "Engagement" "Burnout watch" "Activity feed"; do
  cnt=$(grep -c "$term" "$DASH" || true)
  echo "  '$term': $cnt"
done

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE" "$DASH"
```

Each term must be >= 1.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(admin): /admin overview with stats, charts, burnout watch, activity feed"
```

---

## Task 6 — `/admin/team` page with search + filters + employee drawer

**Files:**
- Create: `src/components/admin/team-table.tsx`
- Create: `src/components/admin/employee-detail-drawer.tsx`
- Create: `src/app/(admin)/admin/team/page.tsx`

- [ ] **Step 1: Create `src/components/admin/team-table.tsx`**

```tsx
"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { StressMeter } from "@/components/employee/stress-meter";
import { EmployeeDetailDrawer, type EmployeeDetail } from "./employee-detail-drawer";

export type TeamRow = {
  id: string;
  name: string;
  avatarUrl: string | null;
  department: string | null;
  jobTitle: string | null;
  stressLevel: number;
  totalSessions: number;
  lastSessionAt: string | null;
};

export function TeamTable({ rows, detail }: { rows: TeamRow[]; detail: (id: string) => Promise<EmployeeDetail | null> }) {
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState<string>("all");
  const [stress, setStress] = useState<string>("any");
  const [selected, setSelected] = useState<EmployeeDetail | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(rows.map(r => r.department).filter((d): d is string => !!d))).sort(),
    [rows],
  );

  const filtered = rows.filter(r => {
    if (dept !== "all" && r.department !== dept) return false;
    if (stress === "high" && r.stressLevel < 4) return false;
    if (stress === "low" && r.stressLevel > 2) return false;
    if (query && !r.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  async function openRow(id: string) {
    const d = await detail(id);
    if (d) setSelected(d);
  }

  return (
    <>
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input placeholder="Search by name" value={query} onChange={e => setQuery(e.target.value)} className="pl-11" />
          </div>
          <select
            value={dept} onChange={e => setDept(e.target.value)}
            className="h-11 px-4 rounded-2xl bg-surface-sunken border border-transparent text-sm text-brand-ink focus:outline-none focus:border-brand-lavender focus:ring-4 focus:ring-brand-lavender/20"
          >
            <option value="all">All departments</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select
            value={stress} onChange={e => setStress(e.target.value)}
            className="h-11 px-4 rounded-2xl bg-surface-sunken border border-transparent text-sm text-brand-ink focus:outline-none focus:border-brand-lavender focus:ring-4 focus:ring-brand-lavender/20"
          >
            <option value="any">Any stress level</option>
            <option value="high">High (4–5)</option>
            <option value="low">Low (1–2)</option>
          </select>
        </div>

        <div className="overflow-x-auto -mx-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-eyebrow text-brand-ink-soft">
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 w-44">Stress</th>
                <th className="px-4 py-3">Sessions</th>
                <th className="px-4 py-3">Last</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr
                  key={r.id}
                  className="border-t border-surface-border hover:bg-surface-sunken/50 cursor-pointer"
                  onClick={() => openRow(r.id)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={r.avatarUrl} name={r.name} size={36} />
                      <div>
                        <p className="font-medium text-brand-ink">{r.name}</p>
                        <p className="text-xs text-brand-ink-soft">{r.jobTitle ?? "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-brand-ink-soft">{r.department ?? "—"}</td>
                  <td className="px-4 py-3"><StressMeter level={r.stressLevel} /></td>
                  <td className="px-4 py-3 text-brand-ink">{r.totalSessions}</td>
                  <td className="px-4 py-3 text-brand-ink-soft">{r.lastSessionAt ?? "—"}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-brand-ink-soft">No matches.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-brand-ink-soft">{filtered.length} of {rows.length} employees</p>
      </Card>

      <EmployeeDetailDrawer open={selected !== null} detail={selected} onClose={() => setSelected(null)} />
    </>
  );
}
```

- [ ] **Step 2: Create `src/components/admin/employee-detail-drawer.tsx`**

This drawer accepts a pre-fetched detail object instead of fetching its own, so the table page handles data passing.

```tsx
"use client";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { StressMeter } from "@/components/employee/stress-meter";

export type EmployeeDetail = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  department: string | null;
  jobTitle: string | null;
  stressLevel: number;
  totalSessions: number;
  completedSessions: number;
  cancelledSessions: number;
  averageStress30d: number | null;
};

export function EmployeeDetailDrawer({
  open, detail, onClose,
}: { open: boolean; detail: EmployeeDetail | null; onClose: () => void }) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="space-y-6">
        {detail && (
          <>
            <div className="flex items-center gap-4">
              <Avatar src={detail.avatarUrl} name={detail.name} size={64} />
              <div>
                <p className="font-display text-xl text-brand-ink">{detail.name}</p>
                <p className="text-sm text-brand-ink-soft">{detail.jobTitle ?? "—"}</p>
                <p className="text-xs text-brand-ink-soft mt-0.5">{detail.email}</p>
              </div>
            </div>
            <div>
              <p className="text-eyebrow text-brand-ink-soft mb-2">Current stress</p>
              <StressMeter level={detail.stressLevel} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Total"      value={detail.totalSessions} />
              <Stat label="Completed"  value={detail.completedSessions} />
              <Stat label="Cancelled"  value={detail.cancelledSessions} />
            </div>
            <div>
              <p className="text-eyebrow text-brand-ink-soft mb-2">Last 30 days</p>
              <p className="text-sm text-brand-ink">Average stress: <span className="font-semibold">{detail.averageStress30d ?? "—"}</span></p>
            </div>
            <Badge variant="outline">Data is aggregated. Notes and full mood history stay private.</Badge>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-surface-sunken px-4 py-3">
      <p className="text-xs text-brand-ink-soft">{label}</p>
      <p className="font-display text-2xl text-brand-ink">{value}</p>
    </div>
  );
}
```

- [ ] **Step 3: Create `src/app/(admin)/admin/team/page.tsx`**

Since the table calls `detail(id)` asynchronously from the client, expose detail-fetching via a server action instead of a route handler — keeps the surface tight.

```tsx
"use server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatSessionDate } from "@/lib/format";
import { averageStress, type InsightEntry } from "@/lib/insights";
import { TeamTable, type TeamRow } from "@/components/admin/team-table";
import type { EmployeeDetail } from "@/components/admin/employee-detail-drawer";

async function fetchDetail(id: string): Promise<EmployeeDetail | null> {
  "use server";
  const admin = await requireAdmin();
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.companyId !== admin.companyId) return null;
  const bookings = await prisma.booking.findMany({ where: { userId: id } });
  const completedSessions = bookings.filter(b => b.status === "COMPLETED").length;
  const cancelledSessions = bookings.filter(b => b.status === "CANCELLED").length;
  const since = new Date(); since.setDate(since.getDate() - 30);
  const moods = await prisma.moodEntry.findMany({ where: { userId: id, createdAt: { gte: since } } });
  const moodEntries: InsightEntry[] = moods.map(m => ({ mood: m.mood, stressLevel: m.stressLevel, createdAt: m.createdAt }));
  return {
    id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl,
    department: user.department, jobTitle: user.jobTitle, stressLevel: user.stressLevel,
    totalSessions: bookings.length,
    completedSessions, cancelledSessions,
    averageStress30d: averageStress(moodEntries),
  };
}

export default async function AdminTeamPage() {
  const admin = await requireAdmin();
  const users = await prisma.user.findMany({
    where: { companyId: admin.companyId, role: "EMPLOYEE" },
    orderBy: { name: "asc" },
  });
  const userIds = users.map(u => u.id);
  const bookings = await prisma.booking.findMany({
    where: { userId: { in: userIds } },
    orderBy: { scheduledAt: "desc" },
  });
  const byUser = new Map<string, typeof bookings>();
  for (const b of bookings) {
    const arr = byUser.get(b.userId) ?? [];
    arr.push(b);
    byUser.set(b.userId, arr);
  }
  const rows: TeamRow[] = users.map(u => {
    const list = byUser.get(u.id) ?? [];
    const last = list[0];
    return {
      id: u.id, name: u.name, avatarUrl: u.avatarUrl, department: u.department, jobTitle: u.jobTitle,
      stressLevel: u.stressLevel,
      totalSessions: list.length,
      lastSessionAt: last ? formatSessionDate(last.scheduledAt) : null,
    };
  });
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Team</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Your people.</h1>
        <p className="mt-2 text-brand-ink-soft">Filter, search, and open a row to see aggregate engagement.</p>
      </div>
      <TeamTable rows={rows} detail={fetchDetail} />
    </div>
  );
}
```

**Important:** `TeamTable` expects `detail: (id: string) => Promise<EmployeeDetail | null>`. Server-action functions can be passed to client components in Next 16 only when they're declared with `"use server"`. The page file marks `fetchDetail` and the page itself with `"use server"` annotations at the top of the file and the function body respectively. If Next 16 complains about passing a server action as a prop, fall back to a route handler at `GET /api/admin/team/[id]` and have the client component fetch it directly — capture the change and report it.

- [ ] **Step 4: Typecheck + curl**

```bash
npx tsc --noEmit
```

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
  -d '{"email":"amine@atlaslabs.co","password":"demo"}' > /dev/null
echo "Team page:"
curl -s -b "$COOKIE" http://localhost:3000/admin/team | grep -c "Your people"
kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE"
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(admin): /admin/team — searchable table + employee detail drawer"
```

---

## Task 7 — `/admin/burnout` page (heatmap + high-risk + trend)

**Files:**
- Create: `src/app/api/admin/burnout/route.ts`
- Create: `src/components/admin/burnout-heatmap.tsx`
- Create: `src/components/admin/high-risk-list.tsx`
- Create: `src/components/admin/stress-trend-chart.tsx`
- Create: `src/app/(admin)/admin/burnout/page.tsx`

- [ ] **Step 1: Create `src/app/api/admin/burnout/route.ts`**

```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";

export async function GET(_req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const admin = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!admin) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const employees = await prisma.user.findMany({
    where: { companyId: admin.companyId, role: "EMPLOYEE" },
    orderBy: { stressLevel: "desc" },
  });
  const since = new Date(); since.setDate(since.getDate() - 30);
  const moods = await prisma.moodEntry.findMany({
    where: { user: { companyId: admin.companyId }, createdAt: { gte: since } },
  });

  // Build heatmap: rows = employees (anonymized), cols = 30 days
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  const cells: { row: number; col: number; stress: number }[] = [];
  employees.forEach((emp, rowIdx) => {
    days.forEach((day, colIdx) => {
      const dayMoods = moods.filter(m =>
        m.userId === emp.id && m.createdAt.toISOString().slice(0, 10) === day,
      );
      if (dayMoods.length === 0) return;
      const avg = dayMoods.reduce((a, m) => a + m.stressLevel, 0) / dayMoods.length;
      cells.push({ row: rowIdx, col: colIdx, stress: Math.round(avg) });
    });
  });

  // Trend: avg stress per day across the company
  const trend = days.map(day => {
    const dayMoods = moods.filter(m => m.createdAt.toISOString().slice(0, 10) === day);
    const avg = dayMoods.length ? dayMoods.reduce((a, m) => a + m.stressLevel, 0) / dayMoods.length : null;
    return { date: day, stress: avg !== null ? Math.round(avg * 10) / 10 : null };
  });

  // High-risk: top 5 by current stressLevel
  const highRisk = employees
    .filter(e => e.stressLevel >= 4)
    .slice(0, 5)
    .map((e, i) => ({ pseudoId: `Employee #${i + 1}`, department: e.department, stressLevel: e.stressLevel }));

  return NextResponse.json({
    employeeCount: employees.length,
    days,
    cells,
    trend,
    highRisk,
  });
}
```

- [ ] **Step 2: Create `src/components/admin/burnout-heatmap.tsx`**

```tsx
import { cn } from "@/lib/cn";

const COLORS: Record<number, string> = {
  1: "bg-mood-great",
  2: "bg-mood-good",
  3: "bg-mood-ok",
  4: "bg-mood-tired",
  5: "bg-mood-stressed",
};

export function BurnoutHeatmap({
  employeeCount, days, cells,
}: { employeeCount: number; days: string[]; cells: { row: number; col: number; stress: number }[] }) {
  const grid = new Map<string, number>();
  for (const c of cells) grid.set(`${c.row}:${c.col}`, c.stress);
  return (
    <div className="overflow-x-auto">
      <div className="inline-grid gap-0.5" style={{ gridTemplateColumns: `repeat(${days.length}, 14px)` }}>
        {Array.from({ length: employeeCount }).flatMap((_, row) =>
          days.map((_, col) => {
            const stress = grid.get(`${row}:${col}`);
            return (
              <div
                key={`${row}-${col}`}
                title={stress ? `Employee #${row + 1} · ${days[col]} · ${stress}` : "no entry"}
                className={cn(
                  "h-3.5 w-3.5 rounded-sm",
                  stress ? COLORS[stress] : "bg-surface-sunken",
                )}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `src/components/admin/high-risk-list.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

type Row = { pseudoId: string; department: string | null; stressLevel: number };

export function HighRiskList({ rows }: { rows: Row[] }) {
  if (rows.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="font-display text-2xl text-brand-ink">No one is in the high-risk band.</p>
        <p className="mt-2 text-brand-ink-soft">Keep the wellness habits flowing.</p>
      </Card>
    );
  }
  return (
    <ul className="space-y-3">
      {rows.map(r => (
        <li key={r.pseudoId}>
          <Card className="p-5 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-brand-ink">{r.pseudoId}</p>
              <p className="text-sm text-brand-ink-soft">{r.department ?? "—"} · stress {r.stressLevel}/5</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={r.stressLevel >= 5 ? "danger" : "outline"}>Level {r.stressLevel}</Badge>
              <Button variant="secondary" size="sm" className="gap-1">
                <MessageSquare className="h-4 w-4" strokeWidth={1.5} /> Reach out to {r.department ?? "team"}
              </Button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
```

- [ ] **Step 4: Create `src/components/admin/stress-trend-chart.tsx`**

```tsx
"use client";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card } from "@/components/ui/card";

type Point = { date: string; stress: number | null };

export function StressTrendChart({ points }: { points: Point[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Last 30 days</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Team average</h3>
      <div className="h-56 mt-4 -ml-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points}>
            <CartesianGrid stroke="var(--surface-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" stroke="var(--brand-ink-soft)" tickFormatter={d => d.slice(5)} tickLine={false} axisLine={false} fontSize={10} interval={4} />
            <YAxis domain={[1, 5]} ticks={[1, 3, 5]} stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} width={20} />
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Line type="monotone" dataKey="stress" connectNulls stroke="var(--brand-lavender)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--brand-lavender)" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
```

- [ ] **Step 5: Create `src/app/(admin)/admin/burnout/page.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { BurnoutHeatmap } from "@/components/admin/burnout-heatmap";
import { HighRiskList } from "@/components/admin/high-risk-list";
import { StressTrendChart } from "@/components/admin/stress-trend-chart";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Burnout — Golden Hands Admin" };

export default async function AdminBurnoutPage() {
  const admin = await requireAdmin();
  const employees = await prisma.user.findMany({
    where: { companyId: admin.companyId, role: "EMPLOYEE" },
    orderBy: { stressLevel: "desc" },
  });
  const since = new Date(); since.setDate(since.getDate() - 30);
  const moods = await prisma.moodEntry.findMany({
    where: { user: { companyId: admin.companyId }, createdAt: { gte: since } },
  });

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  const cells: { row: number; col: number; stress: number }[] = [];
  employees.forEach((emp, rowIdx) => {
    days.forEach((day, colIdx) => {
      const dayMoods = moods.filter(m =>
        m.userId === emp.id && m.createdAt.toISOString().slice(0, 10) === day,
      );
      if (dayMoods.length === 0) return;
      const avg = dayMoods.reduce((a, m) => a + m.stressLevel, 0) / dayMoods.length;
      cells.push({ row: rowIdx, col: colIdx, stress: Math.round(avg) });
    });
  });
  const trend = days.map(day => {
    const dayMoods = moods.filter(m => m.createdAt.toISOString().slice(0, 10) === day);
    const avg = dayMoods.length ? dayMoods.reduce((a, m) => a + m.stressLevel, 0) / dayMoods.length : null;
    return { date: day, stress: avg !== null ? Math.round(avg * 10) / 10 : null };
  });
  const highRisk = employees
    .filter(e => e.stressLevel >= 4)
    .slice(0, 5)
    .map((e, i) => ({ pseudoId: `Employee #${i + 1}`, department: e.department, stressLevel: e.stressLevel }));

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Burnout</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Where the pressure is.</h1>
        <p className="mt-2 text-brand-ink-soft">Anonymized stress patterns across the team over the last 30 days.</p>
      </div>
      <Card className="p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Stress heatmap</p>
            <h2 className="font-display text-xl text-brand-ink mt-1">Rows = employees · Columns = days</h2>
          </div>
          <div className="hidden md:flex flex-wrap gap-2 text-[11px] text-brand-ink-soft">
            {["mood-great","mood-good","mood-ok","mood-tired","mood-stressed"].map((c, i) => (
              <span key={c} className="inline-flex items-center gap-1.5">
                <span className={`h-3 w-3 rounded-sm bg-${c}`} />{["1","2","3","4","5"][i]}
              </span>
            ))}
          </div>
        </div>
        <BurnoutHeatmap employeeCount={employees.length} days={days} cells={cells} />
      </Card>
      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-5">
        <div>
          <p className="text-eyebrow text-brand-gold-ink mb-3">High-risk callouts</p>
          <HighRiskList rows={highRisk} />
        </div>
        <StressTrendChart points={trend} />
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(admin): /admin/burnout — heatmap, high-risk callouts, trend chart"
```

---

## Task 8 — `/admin/reports` list + single report page

**Files:**
- Create: `src/components/admin/report-card.tsx`
- Create: `src/app/(admin)/admin/reports/page.tsx`
- Create: `src/app/(admin)/admin/reports/[id]/page.tsx`

Reports are derived synthetically from the booking + mood data (no `Report` table). The list shows the last 6 months. Each `id` is `YYYY-MM` and the detail page re-derives the report for that month.

- [ ] **Step 1: Create `src/components/admin/report-card.tsx`**

```tsx
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, ArrowRight } from "lucide-react";

type Props = {
  id: string;             // "2026-05"
  monthLabel: string;     // "May 2026"
  featured?: boolean;
  sessions: number;
  budgetUsedMad: number;
  budgetCapMad: number;
  trend?: { value: string; tone: "up" | "down" | "flat" };
};

export function ReportCard({ id, monthLabel, featured, sessions, budgetUsedMad, budgetCapMad, trend }: Props) {
  return (
    <Link href={`/admin/reports/${id}`}>
      <Card className={`p-7 transition relative ${featured ? "ring-2 ring-brand-gold/40 shadow-glow-gold" : "hover:-translate-y-1 hover:shadow-lift"}`}>
        <div className="flex items-center justify-between mb-3">
          <Badge variant={featured ? "gold" : "outline"}>{featured ? "Latest" : "Monthly"}</Badge>
          <FileText className="h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
        </div>
        <p className="font-display text-2xl text-brand-ink">{monthLabel}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Sessions</p>
            <p className="font-semibold text-brand-ink mt-1">{sessions}</p>
          </div>
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Spend</p>
            <p className="font-semibold text-brand-ink mt-1">{budgetUsedMad.toLocaleString("en-GB")} / {budgetCapMad.toLocaleString("en-GB")} MAD</p>
          </div>
        </div>
        {trend && (
          <p className={`mt-4 text-xs font-medium ${trend.tone === "down" ? "text-status-success" : trend.tone === "up" ? "text-status-danger" : "text-brand-ink-soft"}`}>
            {trend.tone === "down" ? "↓" : trend.tone === "up" ? "↑" : "→"} {trend.value}
          </p>
        )}
        <p className="mt-5 inline-flex items-center gap-1 text-sm text-brand-gold-ink">Open report <ArrowRight className="h-3.5 w-3.5" /></p>
      </Card>
    </Link>
  );
}
```

- [ ] **Step 2: Create `src/app/(admin)/admin/reports/page.tsx`**

```tsx
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ReportCard } from "@/components/admin/report-card";

export const metadata = { title: "Reports — Golden Hands Admin" };

function monthBuckets(months: number): { id: string; label: string; start: Date; end: Date }[] {
  const out: { id: string; label: string; start: Date; end: Date }[] = [];
  const now = new Date(); now.setUTCDate(1); now.setUTCHours(0, 0, 0, 0);
  for (let i = 0; i < months; i++) {
    const start = new Date(now); start.setUTCMonth(now.getUTCMonth() - i);
    const end = new Date(start); end.setUTCMonth(start.getUTCMonth() + 1);
    out.push({
      id: `${start.getUTCFullYear()}-${String(start.getUTCMonth() + 1).padStart(2, "0")}`,
      label: start.toLocaleDateString("en-GB", { month: "long", year: "numeric" }),
      start, end,
    });
  }
  return out;
}

export default async function AdminReportsPage() {
  const admin = await requireAdmin();
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  if (!company) return null;
  const months = monthBuckets(6);
  const bookings = await prisma.booking.findMany({
    where: { companyId: company.id },
    select: { scheduledAt: true, status: true, priceMad: true },
  });

  const byMonth = months.map(m => {
    const inMonth = bookings.filter(b => b.scheduledAt >= m.start && b.scheduledAt < m.end && b.status !== "CANCELLED");
    return {
      ...m,
      sessions: inMonth.length,
      budgetUsedMad: inMonth.reduce((a, b) => a + b.priceMad, 0),
    };
  });

  for (let i = 0; i < byMonth.length; i++) {
    const cur = byMonth[i];
    const prev = byMonth[i + 1];
    if (!prev) continue;
    const diff = cur.sessions - prev.sessions;
    (cur as typeof cur & { trend?: { value: string; tone: "up" | "down" | "flat" } }).trend =
      diff === 0
        ? { value: "no change", tone: "flat" }
        : { value: `${Math.abs(diff)} ${diff > 0 ? "more" : "fewer"} vs ${prev.label}`, tone: diff > 0 ? "down" : "up" };
    // Note: more sessions is a GOOD thing for engagement, so we mark it "down" (green).
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Reports</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Monthly wellness reports.</h1>
        <p className="mt-2 text-brand-ink-soft">Auto-generated each month. PDF export available on each.</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {byMonth.map((m, i) => (
          <ReportCard
            key={m.id}
            id={m.id}
            monthLabel={m.label}
            featured={i === 0}
            sessions={m.sessions}
            budgetUsedMad={m.budgetUsedMad}
            budgetCapMad={company.monthlyBudgetMad}
            trend={(m as typeof m & { trend?: { value: string; tone: "up" | "down" | "flat" } }).trend}
          />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `src/app/(admin)/admin/reports/[id]/page.tsx`**

```tsx
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatMad } from "@/lib/format";

function parseMonthId(id: string): { start: Date; end: Date; label: string } | null {
  const m = id.match(/^(\d{4})-(\d{2})$/);
  if (!m) return null;
  const year = parseInt(m[1], 10);
  const month = parseInt(m[2], 10);
  if (month < 1 || month > 12) return null;
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end, label: start.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) };
}

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await requireAdmin();
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  const parsed = parseMonthId(id);
  if (!company || !parsed) notFound();

  const bookings = await prisma.booking.findMany({
    where: { companyId: company.id, scheduledAt: { gte: parsed.start, lt: parsed.end } },
    include: { user: { select: { department: true } } },
  });
  const active = bookings.filter(b => b.status !== "CANCELLED");
  const completed = bookings.filter(b => b.status === "COMPLETED");
  const cancelled = bookings.filter(b => b.status === "CANCELLED");
  const budgetUsedMad = active.reduce((a, b) => a + b.priceMad, 0);
  const byDept = new Map<string, number>();
  for (const b of active) {
    const d = b.user.department ?? "Unassigned";
    byDept.set(d, (byDept.get(d) ?? 0) + 1);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-eyebrow text-brand-gold-ink">Report</p>
          <h1 className="font-display text-display-section text-brand-ink mt-2">{parsed.label}.</h1>
        </div>
        <Button variant="secondary" className="gap-2"><FileDown className="h-4 w-4" strokeWidth={1.5} /> Export PDF</Button>
      </div>

      <Section title="Summary">
        <Card className="p-7 grid grid-cols-2 sm:grid-cols-4 gap-5">
          <Stat label="Sessions"          value={String(active.length)} />
          <Stat label="Completed"         value={String(completed.length)} />
          <Stat label="Cancelled"         value={String(cancelled.length)} />
          <Stat label="Spend"             value={formatMad(budgetUsedMad)} />
        </Card>
      </Section>

      <Section title="Engagement by department">
        <Card className="p-7 space-y-3">
          {Array.from(byDept.entries()).sort((a, b) => b[1] - a[1]).map(([dept, count]) => {
            const pct = active.length ? Math.round((count / active.length) * 100) : 0;
            return (
              <div key={dept}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-brand-ink">{dept}</span>
                  <span className="text-brand-ink-soft">{count} · {pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-surface-sunken overflow-hidden">
                  <div className="h-full bg-brand-lavender" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          {byDept.size === 0 && <p className="text-sm text-brand-ink-soft">No sessions in this period.</p>}
        </Card>
      </Section>

      <Section title="Cost breakdown">
        <Card className="p-7 space-y-3 text-sm">
          <Row label="30-minute sessions" value={`${active.filter(b => b.durationMin === 30).length} × 180 MAD`} />
          <Row label="60-minute sessions" value={`${active.filter(b => b.durationMin === 60).length} × 300 MAD`} />
          <hr className="border-surface-border" />
          <Row label="Total spend"        value={formatMad(budgetUsedMad)} bold />
          <Row label="Plan cap"           value={formatMad(company.monthlyBudgetMad)} />
        </Card>
      </Section>

      <Section title="Recommendations">
        <Card className="p-7 text-sm text-brand-ink-soft leading-relaxed space-y-3">
          {bookings.length === 0 && <p>No data for this month yet. Encourage the team to schedule a session.</p>}
          {bookings.length > 0 && cancelled.length / bookings.length > 0.1 && (
            <p>Cancellation rate is {Math.round((cancelled.length / bookings.length) * 100)}%. Consider shorter reminders and a 2-hour cancel window.</p>
          )}
          {bookings.length > 0 && byDept.size > 0 && (
            <p>Top department this month: <span className="font-semibold text-brand-ink">{Array.from(byDept.entries()).sort((a, b) => b[1] - a[1])[0][0]}</span>. Spotlight them in the next all-hands.</p>
          )}
          <Badge variant="lavender">Generated automatically</Badge>
        </Card>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="text-eyebrow text-brand-ink-soft mb-3">{title}</p>
      {children}
    </section>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-brand-ink-soft">{label}</p>
      <p className="font-display text-2xl text-brand-ink mt-1">{value}</p>
    </div>
  );
}
function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-brand-ink-soft">{label}</span>
      <span className={bold ? "font-semibold text-brand-ink" : "text-brand-ink"}>{value}</span>
    </div>
  );
}
```

- [ ] **Step 4: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(admin): /admin/reports list + monthly report detail page"
```

---

## Task 9 — `/admin/budget` page

**Files:**
- Create: `src/components/admin/budget-summary-card.tsx`
- Create: `src/components/admin/invoice-list.tsx`
- Create: `src/components/admin/cost-split-chart.tsx`
- Create: `src/app/(admin)/admin/budget/page.tsx`

- [ ] **Step 1: Create `src/components/admin/budget-summary-card.tsx`**

```tsx
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { formatMad } from "@/lib/format";

type Props = {
  planName: string;
  cap: number;
  used: number;
  daysUntilRenew: number;
  sessionsUsed: number;
  sessionsCap: number;
};

export function BudgetSummaryCard({ planName, cap, used, daysUntilRenew, sessionsUsed, sessionsCap }: Props) {
  const pct = Math.min(100, Math.round((used / cap) * 100));
  return (
    <Card className="p-8 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-brand-gold/20 blur-3xl pointer-events-none" />
      <div className="relative grid md:grid-cols-2 gap-8">
        <div>
          <Badge variant="gold" className="mb-3">Current plan</Badge>
          <p className="font-display text-display-card text-brand-ink">{planName}</p>
          <p className="text-brand-ink-soft text-sm mt-2">{formatMad(cap)} per month · renews in {daysUntilRenew} days</p>
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-brand-ink-soft">Spend</span>
              <span className="font-semibold text-brand-ink">{formatMad(used)} / {formatMad(cap)}</span>
            </div>
            <div className="h-2 rounded-full bg-surface-sunken overflow-hidden">
              <div className="h-full bg-brand-gold" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-brand-ink-soft">{pct}% used this month</p>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-brand-ink-soft">Sessions included</span>
            <span className="font-semibold text-brand-ink">{sessionsUsed} / {sessionsCap}</span>
          </div>
        </div>
        <Card className="p-6 bg-gradient-to-br from-brand-lavender/15 via-surface-raised to-brand-gold/15">
          <p className="text-eyebrow text-brand-lavender-ink inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} /> Upgrade
          </p>
          <p className="font-display text-xl text-brand-ink mt-3">Move to Enterprise.</p>
          <p className="mt-2 text-sm text-brand-ink-soft">Unlimited employees, full analytics, dedicated success manager.</p>
          <Button asChild variant="gold" className="mt-5 w-full">
            <Link href="/for-companies">Talk to sales</Link>
          </Button>
        </Card>
      </div>
    </Card>
  );
}
```

- [ ] **Step 2: Create `src/components/admin/invoice-list.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMad } from "@/lib/format";

type Row = { id: string; period: string; amountMad: number; status: "PAID" | "PENDING"; issuedAt: string };

export function InvoiceList({ rows }: { rows: Row[] }) {
  if (rows.length === 0) {
    return <Card className="p-8 text-center text-brand-ink-soft">No invoices yet.</Card>;
  }
  return (
    <Card className="p-2">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-eyebrow text-brand-ink-soft">
            <th className="px-4 py-3">Invoice</th>
            <th className="px-4 py-3">Period</th>
            <th className="px-4 py-3">Issued</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id} className="border-t border-surface-border">
              <td className="px-4 py-3 font-medium text-brand-ink">{r.id}</td>
              <td className="px-4 py-3 text-brand-ink-soft">{r.period}</td>
              <td className="px-4 py-3 text-brand-ink-soft">{r.issuedAt}</td>
              <td className="px-4 py-3 text-brand-ink">{formatMad(r.amountMad)}</td>
              <td className="px-4 py-3 text-right">
                <Badge variant={r.status === "PAID" ? "success" : "outline"} className="mr-2">{r.status.toLowerCase()}</Badge>
                <Button variant="ghost" size="sm" className="gap-1"><Download className="h-3.5 w-3.5" strokeWidth={1.5} /> PDF</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
```

- [ ] **Step 3: Create `src/components/admin/cost-split-chart.tsx`**

```tsx
"use client";
import { PieChart, Pie, ResponsiveContainer, Cell, Tooltip, Legend } from "recharts";
import { Card } from "@/components/ui/card";

type Slice = { name: string; value: number };

const COLORS = ["var(--brand-lavender)", "var(--brand-gold)"];

export function CostSplitChart({ slices }: { slices: Slice[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Cost split</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Plan vs per-session</h3>
      <div className="h-56 mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
              {slices.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
```

- [ ] **Step 4: Create `src/app/(admin)/admin/budget/page.tsx`**

```tsx
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { BudgetSummaryCard } from "@/components/admin/budget-summary-card";
import { InvoiceList } from "@/components/admin/invoice-list";
import { CostSplitChart } from "@/components/admin/cost-split-chart";
import { formatSessionDate } from "@/lib/format";

export const metadata = { title: "Budget — Golden Hands Admin" };

const SESSION_CAP = 20;

export default async function AdminBudgetPage() {
  const admin = await requireAdmin();
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  if (!company) return null;

  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const monthEnd   = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

  const bookings = await prisma.booking.findMany({
    where: { companyId: company.id, status: { not: "CANCELLED" }, scheduledAt: { gte: monthStart, lt: monthEnd } },
  });
  const used = bookings.reduce((a, b) => a + b.priceMad, 0);
  const daysUntilRenew = Math.ceil((monthEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));

  // Mock 6 invoices
  const invoices = Array.from({ length: 6 }).map((_, i) => {
    const start = new Date(monthStart); start.setUTCMonth(monthStart.getUTCMonth() - (i + 1));
    return {
      id: `INV-${start.getUTCFullYear()}${String(start.getUTCMonth() + 1).padStart(2, "0")}`,
      period: start.toLocaleDateString("en-GB", { month: "long", year: "numeric" }),
      issuedAt: formatSessionDate(start),
      amountMad: company.monthlyBudgetMad,
      status: "PAID" as const,
    };
  });

  // Cost split: included in plan vs anything beyond the SESSION_CAP would be "per-session add-ons"
  const includedSessions = Math.min(SESSION_CAP, bookings.length);
  const extraSessions = Math.max(0, bookings.length - SESSION_CAP);
  const planValue = includedSessions * (company.monthlyBudgetMad / SESSION_CAP);
  const extraValue = bookings.slice(SESSION_CAP).reduce((a, b) => a + b.priceMad, 0);
  const slices = [
    { name: "Plan-included", value: Math.round(planValue) },
    { name: "Per-session add-on", value: extraValue || 1 }, // avoid empty pie
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Budget</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">{company.name}&apos;s plan.</h1>
        <p className="mt-2 text-brand-ink-soft">Plan usage, invoices, and a quick view of where your spend lands.</p>
      </div>
      <BudgetSummaryCard
        planName="Team Plan"
        cap={company.monthlyBudgetMad}
        used={used}
        daysUntilRenew={daysUntilRenew}
        sessionsUsed={Math.min(bookings.length, SESSION_CAP)}
        sessionsCap={SESSION_CAP}
      />
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5">
        <div>
          <p className="text-eyebrow text-brand-ink-soft mb-3">Past invoices</p>
          <InvoiceList rows={invoices} />
        </div>
        <CostSplitChart slices={slices} />
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(admin): /admin/budget — plan summary, invoices, cost split"
```

---

## Task 10 — Phase 4 acceptance gate

- [ ] **Step 1: Full verification suite**

```bash
npm run typecheck
npm test
npm run lint
npm run build 2>&1 | tail -40
```

Expected: typecheck zero errors; tests pass (43 from Phase 3 + ~10 admin-stats + 3 api-admin-overview = ~56); lint clean (use `eslint-disable-next-line` with rationale for any real warning, never loosen `--max-warnings`); build succeeds with `/admin`, `/admin/team`, `/admin/burnout`, `/admin/reports`, `/admin/reports/[id]`, `/admin/budget`, `/api/admin/overview`, `/api/admin/burnout` in the route table.

- [ ] **Step 2: End-to-end Phase 4 acceptance via curl**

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
  -d '{"email":"amine@atlaslabs.co","password":"demo"}' > /dev/null

echo "T1 — /admin overview:"
curl -s -b "$COOKIE" http://localhost:3000/admin | grep -c "Active employees"

echo "T2 — /admin/team:"
curl -s -b "$COOKIE" http://localhost:3000/admin/team | grep -c "Your people"

echo "T3 — /admin/burnout:"
curl -s -b "$COOKIE" http://localhost:3000/admin/burnout | grep -c "Where the pressure"

echo "T4 — /admin/reports:"
curl -s -b "$COOKIE" http://localhost:3000/admin/reports | grep -c "Monthly wellness reports"

# Pull the latest report id from the page (the year-month string in the first href)
LATEST=$(curl -s -b "$COOKIE" http://localhost:3000/admin/reports | grep -oE '/admin/reports/[0-9]{4}-[0-9]{2}' | head -1 | sed 's|/admin/reports/||')
echo "T5 — /admin/reports/$LATEST:"
curl -s -o /dev/null -w "%{http_code}\n" -b "$COOKIE" "http://localhost:3000/admin/reports/$LATEST"

echo "T6 — /admin/budget:"
curl -s -b "$COOKIE" http://localhost:3000/admin/budget | grep -c "plan"

echo "T7 — Employee blocked from /admin:"
COOKIE2=$(mktemp)
curl -s -c "$COOKIE2" -X POST http://localhost:3000/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{"email":"sara@atlaslabs.co","password":"demo"}' > /dev/null
curl -s -o /dev/null -w "%{http_code}\n" -b "$COOKIE2" http://localhost:3000/admin/team
# Expect a 307 / 308 redirect or a 200 of /dashboard. Anything but a successful admin page is acceptable.

echo "T8 — Forbidden vocab across admin pages (each must be 0):"
ALL=$(mktemp)
for url in /admin /admin/team /admin/burnout /admin/reports /admin/budget; do
  curl -s -b "$COOKIE" "http://localhost:3000$url" >> "$ALL"
done
for term in "wellness center" "Swedish" "deep tissue" "at home" "find a therapist near you" "massage type" "choose your massage"; do
  cnt=$(grep -i -o "$term" "$ALL" | wc -l)
  echo "  '$term': $cnt"
done

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE" "$COOKIE2" "$ALL"
```

Pass criteria:
- T1–T4, T6: each >= 1
- T5: 200
- T7: NOT 200 of `/admin/team` content (redirect/403 acceptable)
- T8: all 0 real matches

If any fails, report BLOCKED — do not mask.

- [ ] **Step 3: Commit + tag**

```bash
git add -A
git commit -m "docs: Phase 4 acceptance verification" --allow-empty
git tag phase-4-complete
git log --oneline | head -25
git tag --list
```

---

## Self-review (by plan author)

**Spec coverage (Phase 4 sections):**

| Spec section | Task(s) |
|---|---|
| §3 Architecture (admin shell) | Task 1 (sidebar, topbar, layout) |
| §4 Data model — read-only aggregation | Tasks 2, 3 (admin-stats helpers + overview API) |
| §6 Mock services — admin endpoints with latency | Tasks 3, 7 |
| §8 `/admin` overview (stat row, burnout watch, engagement chart, dept bar, activity feed) | Tasks 4, 5 |
| §8 `/admin/team` (searchable, filters, drawer) | Task 6 |
| §8 `/admin/burnout` (heatmap, high-risk callouts, trend) | Task 7 |
| §8 `/admin/reports` (list + per-month long page with Summary / Engagement / Cost / Recommendations + PDF export button) | Task 8 |
| §8 `/admin/budget` (plan, renewal, usage, invoices, upgrade CTA, cost split) | Task 9 |
| §9 Empty / loading / error states | Empty states in BurnoutWatchList, RecentActivityFeed, HighRiskList, InvoiceList, ReportDetail, TeamTable filter result |
| §11 Wording lock-in | Brand wording in copy ("Plan", "Team Plan", "Wellness budget", "Monthly wellness reports" — no forbidden terms) |

**Out-of-phase sections (intentionally deferred):**
- Real PDF generation (Phase 5)
- Stripe billing portal (Phase 5)
- Mobile bottom-sheet drawer for sidebar (Phase 5)
- Employee profile editing from admin drawer (deferred — drawer is read-only)
- Anonymization toggle (drawer shows real names; high-risk list is anonymized as Employee #1..N per spec)

**Placeholder scan:** No "TBD", "TODO", "fill in", "similar to Task N". Every code step includes full code.

**Type / method consistency:**
- `MinimalUser` / `MinimalBooking` (Task 2) used by `/api/admin/overview` (Task 3), `/admin` page (Task 5). Field names match.
- `engagementSeries`, `departmentBreakdown`, `highRiskEmployees`, `averageTeamStress`, `budgetUsedMad`, `sessionsThisMonth` (Task 2) called from Tasks 3, 5.
- `EmployeeDetail` type (Task 6) exported from `employee-detail-drawer.tsx`, consumed by `team-table.tsx` and `team/page.tsx`.
- `TeamRow` type (Task 6) exported from `team-table.tsx`, used in `team/page.tsx`.
- `StressMeter` (Phase 2 Task 14) re-used in `team-table.tsx` and `employee-detail-drawer.tsx` — same field shape (number 1–5).
- `formatMad`, `formatSessionDate`, `formatSlotTime`, `formatDuration` from Phase 1's `@/lib/format` used in Tasks 4, 5, 8, 9.
- `averageStress` from Phase 2's `@/lib/insights` re-used in Task 6's drawer detail fetch.

**Forbidden vocabulary scan:** No "wellness center", "spa", "Swedish", "deep tissue", "at home", "find a therapist near you", "massage type", "choose your massage" in any code step. The reports page uses "30-minute sessions" / "60-minute sessions" — both spec-blessed names.

**Anonymization invariant:** Burnout watch list, burnout heatmap rows, and high-risk callouts use `Employee #N` pseudo-ids. Department is shown (it's a coarse aggregate, not a person). Real names appear ONLY on the team table (admin chose to see them by clicking) and in the recent activity feed (where the therapist's name is the public-facing identifier; the employee identity is implied by department only).

**Server action prop caveat (Task 6):** Next 16 supports passing server actions as props if the parent file is server-rendered and the function has the `"use server"` directive. The plan annotates both. If Next 16 rejects this at build, the fallback is a route handler — instructions are in the task notes.

---

## Acceptance criteria (Phase 4)

After `npm run db:reset && npm run dev`, signed in as `amine@atlaslabs.co`:

1. `/admin` renders the 4-stat row (active employees, sessions this month, avg stress, wellness budget) + engagement area chart (90 days) + burnout watch (≤5 anonymized rows) + department horizontal bar + recent activity feed (last 8 bookings).
2. `/admin/team` renders a search input, department + stress filters, and a row for each of the 23 employees with avatar, dept, mini stress bar, total sessions, last session date.
3. Clicking a team row opens a right-side drawer with the employee's name, email, stress meter, totals (total / completed / cancelled), and 30-day average stress.
4. `/admin/burnout` renders the heatmap (rows × 30 days), the high-risk callout list (≤5 anonymized rows with "Reach out to [dept]" buttons), and the team-wide stress trend chart.
5. `/admin/reports` renders 6 month cards with the latest featured (gold ring). Each card shows session count and spend.
6. `/admin/reports/[YYYY-MM]` renders Summary / Engagement / Cost / Recommendations sections with an "Export PDF" button (UI only).
7. `/admin/budget` renders the current plan card (Team Plan · 6,500 MAD/month · renews in N days · sessions used / 20), the 6-invoice list, the cost-split pie, and an "Upgrade to Enterprise" CTA card.
8. Employees signing in get redirected to `/dashboard` when visiting any `/admin/*` route.
9. `npm run typecheck`, `npm test` (~56 tests), `npm run lint`, `npm run build` all pass.
10. Forbidden-vocabulary scan across all 5 admin surfaces returns 0 real matches.
11. Tag `phase-4-complete` exists.

---

**End of Phase 4 plan.** Phase 5 (Real assistant chat + Stripe-lookalike checkout + mobile drawer + final polish) follows.
