# Phase 5 — AI Assistant Chat, Checkout, Mobile Drawer, Final Polish

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close out the prototype. Replace the assistant placeholder with a working chat UI backed by a mock suggestion engine, build the Stripe-lookalike `/checkout/[plan]` page so the pricing CTAs lead somewhere real, add a mobile bottom-sheet navigation drawer so both shells work on phones, and finish with a README refresh + a final mobile QA pass.

**Architecture:** The assistant chat is a `"use client"` thread component that POSTs to `POST /api/assistant/suggest`; the route picks a contextual `AssistantSuggestion` row from the DB based on a keyword match against the user's message (or their current stress band as a fallback) and returns it plus a short empathetic reply. No LLM call — deterministic selection over the seeded suggestion table, fronted by a typing-indicator delay so it feels alive. Checkout is a server component that loads the plan from the `Plan` table, rendering a Stripe-shaped two-column layout; a client `CheckoutForm` island fakes a 1.5 s processing spinner then flips to a success state. The mobile drawer is a single shared `MobileNav` client component driven by the existing `Sheet` primitive; the previously-inert hamburger buttons in both topbars get wired to open it.

**Tech Stack:** Already in place — Next.js 16, React 19, Tailwind v4, Framer Motion, Prisma + SQLite, the `Sheet` primitive (Phase 1), `apiPost` (Phase 2). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-05-28-golden-hands-wellness-design.md` — sections §6 Mock services (AI + payments) · §8 `/assistant`, `/checkout/[plan]` · §9 Cross-cutting (mobile) · §11 Wording lock-in · §12 out-of-scope items now being implemented.

**Phase scope:**
- `lib/assistant.ts` — pure suggestion-selection logic (keyword → category, stress band → trigger) with tests
- `POST /api/assistant/suggest` — returns a suggestion + canned reply, auth-gated, with tests
- Assistant chat thread UI replacing the Phase 2 placeholder grid (keeps the suggestion cards as conversation seeds)
- `POST /api/checkout/[plan]` — fake 1.5 s success, validates the plan slug, with tests
- `CheckoutForm` client island + `/checkout/[plan]` server page (Stripe lookalike)
- Pricing CTAs now point at `/checkout/team` (and per-session / enterprise route appropriately)
- `MobileNav` shared bottom-sheet drawer + wiring the hamburger in both `employee-topbar` and `admin-topbar`
- README refresh (Phase 5 features, full route list, final demo script)
- Final acceptance gate + mobile-viewport checks + `phase-5-complete` tag

**Out of phase scope (acknowledged, never built — matches spec §12):**
- A real LLM-backed assistant (the mock is deterministic by design)
- Real Stripe charges / webhooks (checkout is a lookalike)
- Real Clerk auth (the cookie shim stays)
- i18n runtime (FR/AR) — string structure remains English-only
- Native mobile apps — responsive web is the deliverable

---

## File structure created or modified

```
golden-hands-wellness/
├── src/
│   ├── app/
│   │   ├── (employee)/assistant/page.tsx          # REPLACE Phase 2 placeholder
│   │   ├── checkout/
│   │   │   └── [plan]/page.tsx                     # NEW — server shell (NOT inside (employee)/(admin))
│   │   └── api/
│   │       ├── assistant/suggest/route.ts          # NEW — POST
│   │       └── checkout/[plan]/route.ts            # NEW — POST (fake success)
│   │
│   ├── components/
│   │   ├── employee/assistant/
│   │   │   ├── assistant-thread.tsx                # NEW — chat client island
│   │   │   └── assistant-message.tsx               # NEW — bubble
│   │   ├── checkout/
│   │   │   └── checkout-form.tsx                   # NEW — Stripe-shaped form island
│   │   ├── marketing/pricing-cards.tsx             # MODIFY — CTA hrefs → /checkout/...
│   │   ├── shared/
│   │   │   └── mobile-nav.tsx                      # NEW — bottom-sheet drawer
│   │   ├── employee/employee-topbar.tsx            # MODIFY — wire hamburger
│   │   └── admin/admin-topbar.tsx                  # MODIFY — wire hamburger
│   │
│   └── lib/
│       └── assistant.ts                            # NEW — suggestion selection logic
│
├── tests/
│   ├── assistant.test.ts                           # NEW — pure logic
│   ├── api-assistant.test.ts                       # NEW
│   └── api-checkout.test.ts                        # NEW
│
└── README.md                                       # MODIFY — Phase 5 features + route list
```

---

## Task 1 — `lib/assistant.ts` suggestion selection logic with tests

**Files:**
- Create: `src/lib/assistant.ts`
- Create: `tests/assistant.test.ts`

Pure functions. Given the user's typed message and current stress level, pick the best `trigger` to query the suggestion table by, and produce a short empathetic reply line. No DB, no I/O — the route layer does the Prisma lookup using the returned trigger.

- [ ] **Step 1: Write the failing test at `tests/assistant.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { pickTrigger, empatheticReply, type Suggestion } from "@/lib/assistant";

describe("pickTrigger", () => {
  it("maps stress/overwhelm keywords to high-stress", () => {
    expect(pickTrigger("I feel so stressed and overwhelmed", 3)).toBe("high-stress");
    expect(pickTrigger("work is crushing me", 3)).toBe("high-stress");
  });

  it("maps tired/exhausted keywords to tired", () => {
    expect(pickTrigger("I'm exhausted today", 3)).toBe("tired");
    expect(pickTrigger("so sleepy and drained", 3)).toBe("tired");
  });

  it("maps booking intent to post-booking", () => {
    expect(pickTrigger("should I book a massage?", 3)).toBe("post-booking");
  });

  it("falls back to stress band when no keyword matches", () => {
    expect(pickTrigger("hello", 5)).toBe("high-stress");
    expect(pickTrigger("hello", 4)).toBe("tired");
    expect(pickTrigger("hello", 2)).toBe("midday");
    expect(pickTrigger("hello", 1)).toBe("midday");
  });
});

describe("empatheticReply", () => {
  it("returns a non-empty empathetic line that references the suggestion title", () => {
    const s: Suggestion = { id: "x", trigger: "high-stress", category: "breathing", title: "Try a 4-7-8 breath cycle", body: "…", actionLabel: null, actionHref: null };
    const reply = empatheticReply("I'm stressed", s);
    expect(reply.length).toBeGreaterThan(0);
    expect(reply.toLowerCase()).toContain("4-7-8".toLowerCase());
  });

  it("handles a null suggestion gracefully", () => {
    const reply = empatheticReply("hello", null);
    expect(reply.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run, confirm failure**

```bash
npm test -- assistant
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement `src/lib/assistant.ts`**

```ts
export type Trigger = "high-stress" | "tired" | "midday" | "post-booking";

export type Suggestion = {
  id: string;
  trigger: string;
  category: string;
  title: string;
  body: string;
  actionLabel: string | null;
  actionHref: string | null;
};

const KEYWORDS: { trigger: Trigger; words: string[] }[] = [
  { trigger: "high-stress", words: ["stress", "stressed", "overwhelm", "overwhelmed", "anxious", "anxiety", "panic", "crushing", "burnt", "burnout", "pressure"] },
  { trigger: "tired", words: ["tired", "exhausted", "sleepy", "drained", "fatigue", "fatigued", "no energy", "worn out"] },
  { trigger: "post-booking", words: ["book", "booking", "massage", "session", "appointment", "schedule"] },
];

/**
 * Choose which suggestion trigger best fits the user's message.
 * Keyword match wins; otherwise fall back to the stress band.
 */
export function pickTrigger(message: string, stressLevel: number): Trigger {
  const lower = message.toLowerCase();
  for (const { trigger, words } of KEYWORDS) {
    if (words.some(w => lower.includes(w))) return trigger;
  }
  if (stressLevel >= 5) return "high-stress";
  if (stressLevel >= 4) return "tired";
  return "midday";
}

/**
 * A short empathetic lead-in that references the chosen suggestion.
 */
export function empatheticReply(message: string, suggestion: Suggestion | null): string {
  if (!suggestion) {
    return "I hear you. Take one slow breath — you're already doing the right thing by checking in.";
  }
  const openers: Record<string, string> = {
    "high-stress": "That sounds heavy. Let's bring it down a notch.",
    "tired": "Running low is a signal, not a failure. Try this.",
    "midday": "Nice — a small reset keeps the good days good.",
    "post-booking": "Great instinct. Here's a way to make the most of it.",
  };
  const opener = openers[suggestion.trigger] ?? "Here's something that might help.";
  return `${opener} ${suggestion.title}: ${suggestion.body}`;
}
```

- [ ] **Step 4: Confirm pass + full suite**

```bash
npm test -- assistant
npm test
```

Expected: `assistant` 6 cases pass; full suite goes from 55 to 61.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(lib): assistant suggestion selection + empathetic reply with tests"
```

---

## Task 2 — `POST /api/assistant/suggest` with tests

**Files:**
- Create: `src/app/api/assistant/suggest/route.ts`
- Create: `tests/api-assistant.test.ts`

Auth-gated. Body `{ message: string }`. Resolves the trigger via `pickTrigger`, finds a matching `AssistantSuggestion` (random among matches for variety, deterministic-enough for the demo), and returns `{ suggestion, reply }`.

- [ ] **Step 1: Write failing test at `tests/api-assistant.test.ts`**

```ts
import { vi, describe, it, expect, beforeAll } from "vitest";

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return { ...actual, getSession: vi.fn(async () => null) };
});

import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { POST } from "@/app/api/assistant/suggest/route";
import * as authMod from "@/lib/auth";

const mockedAuth = authMod as unknown as { getSession: ReturnType<typeof vi.fn> };

let userId: string;

beforeAll(async () => {
  await runSeed();
  const u = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  userId = u!.id;
  mockedAuth.getSession.mockResolvedValue({ userId, role: "EMPLOYEE" });
});

describe("POST /api/assistant/suggest", () => {
  it("returns a suggestion and a reply for a stress message", async () => {
    const res = await POST(new Request("http://localhost/api/assistant/suggest", {
      method: "POST",
      body: JSON.stringify({ message: "I feel really stressed" }),
    }));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.suggestion).toBeTruthy();
    expect(typeof data.suggestion.title).toBe("string");
    expect(typeof data.reply).toBe("string");
    expect(data.reply.length).toBeGreaterThan(0);
  });

  it("always returns a suggestion even for an unmatched message (stress-band fallback)", async () => {
    const res = await POST(new Request("http://localhost/api/assistant/suggest", {
      method: "POST",
      body: JSON.stringify({ message: "asdfghjkl" }),
    }));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.suggestion).toBeTruthy();
  });

  it("rejects an empty message", async () => {
    const res = await POST(new Request("http://localhost/api/assistant/suggest", {
      method: "POST",
      body: JSON.stringify({ message: "" }),
    }));
    expect(res.status).toBe(400);
  });

  it("rejects unauthenticated requests", async () => {
    mockedAuth.getSession.mockResolvedValueOnce(null);
    const res = await POST(new Request("http://localhost/api/assistant/suggest", {
      method: "POST",
      body: JSON.stringify({ message: "hi" }),
    }));
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 2: Confirm failure**

```bash
npm test -- api-assistant
```

- [ ] **Step 3: Create `src/app/api/assistant/suggest/route.ts`**

```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";
import { pickTrigger, empatheticReply, type Suggestion } from "@/lib/assistant";

const schema = z.object({ message: z.string().min(1).max(500) });

export async function POST(req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  const stressLevel = user?.stressLevel ?? 3;
  const trigger = pickTrigger(parsed.data.message, stressLevel);

  const matches = await prisma.assistantSuggestion.findMany({ where: { trigger } });
  // Pick one; if the trigger has no rows, fall back to any suggestion.
  let chosen: Suggestion | null = null;
  if (matches.length > 0) {
    chosen = matches[Math.floor(Math.random() * matches.length)];
  } else {
    const any = await prisma.assistantSuggestion.findFirst();
    chosen = any ?? null;
  }

  const reply = empatheticReply(parsed.data.message, chosen);
  return NextResponse.json({ suggestion: chosen, reply });
}
```

- [ ] **Step 4: Confirm pass + full suite + commit**

```bash
npm test -- api-assistant
npm test
git add -A
git commit -m "feat(api): /api/assistant/suggest with mock suggestion engine + tests"
```

Expected: api-assistant 4 cases pass; full suite ~65.

---

## Task 3 — Assistant message bubble + chat thread components

**Files:**
- Create: `src/components/employee/assistant/assistant-message.tsx`
- Create: `src/components/employee/assistant/assistant-thread.tsx`

- [ ] **Step 1: Create `src/components/employee/assistant/assistant-message.tsx`**

```tsx
import { Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/cn";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  suggestion?: { title: string; body: string; actionLabel: string | null; actionHref: string | null } | null;
};

export function AssistantMessage({ message, userName }: { message: ChatMessage; userName: string }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      {isUser ? (
        <Avatar name={userName} size={32} />
      ) : (
        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-lavender to-brand-gold grid place-items-center shrink-0">
          <Sparkles className="h-4 w-4 text-white" strokeWidth={1.5} />
        </div>
      )}
      <div className={cn("max-w-[80%] space-y-2")}>
        <div
          className={cn(
            "rounded-3xl px-4 py-3 text-sm leading-relaxed",
            isUser
              ? "bg-brand-ink text-white rounded-tr-md"
              : "bg-surface-sunken text-brand-ink rounded-tl-md",
          )}
        >
          {message.text}
        </div>
      </div>
    </div>
  );
}

export function TypingBubble() {
  return (
    <div className="flex gap-3">
      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-lavender to-brand-gold grid place-items-center shrink-0">
        <Sparkles className="h-4 w-4 text-white" strokeWidth={1.5} />
      </div>
      <div className="bg-surface-sunken rounded-3xl rounded-tl-md px-4 py-3 flex items-center gap-1">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="h-2 w-2 rounded-full bg-brand-ink-soft/50 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/employee/assistant/assistant-thread.tsx`**

```tsx
"use client";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiPost } from "@/lib/api-client";
import { AssistantMessage, TypingBubble, type ChatMessage } from "./assistant-message";

type SuggestResponse = {
  suggestion: { title: string; body: string; actionLabel: string | null; actionHref: string | null } | null;
  reply: string;
};

const STARTERS = [
  "I feel stressed today",
  "I'm exhausted",
  "Should I book a massage?",
  "Help me reset for 2 minutes",
];

export function AssistantThread({ userName }: { userName: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: `Hi ${userName.split(" ")[0]}. I'm your wellness assistant. Tell me how you're feeling, or tap a suggestion below.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setThinking(true);
    try {
      const data = await apiPost<SuggestResponse>("/api/assistant/suggest", { message: trimmed });
      // brief typing delay for feel
      await new Promise(r => setTimeout(r, 500));
      const reply: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        suggestion: data.suggestion,
      };
      setMessages(m => [...m, reply]);
    } catch {
      setMessages(m => [...m, {
        id: `a-err-${Date.now()}`,
        role: "assistant",
        text: "I had trouble finding a suggestion just now. Try again in a moment.",
      }]);
    } finally {
      setThinking(false);
    }
  }

  return (
    <Card className="flex flex-col h-[calc(100vh-13rem)] min-h-[420px] overflow-hidden">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5">
        {messages.map(m => (
          <div key={m.id} className="space-y-2">
            <AssistantMessage message={m} userName={userName} />
            {m.suggestion?.actionHref && m.suggestion.actionLabel && (
              <div className="ml-11">
                <Button asChild size="sm" variant="gold">
                  <Link href={m.suggestion.actionHref}>{m.suggestion.actionLabel}</Link>
                </Button>
              </div>
            )}
          </div>
        ))}
        {thinking && <TypingBubble />}
      </div>

      {messages.length <= 1 && (
        <div className="px-6 pb-3 flex flex-wrap gap-2">
          {STARTERS.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="px-3 py-1.5 rounded-full border border-surface-border text-sm text-brand-ink-soft hover:bg-surface-sunken transition"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={e => { e.preventDefault(); send(input); }}
        className="border-t border-surface-border p-4 flex items-center gap-3"
      >
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="How are you feeling?"
          className="flex-1"
        />
        <Button type="submit" variant="gold" size="md" disabled={!input.trim() || thinking} className="px-4">
          <Send className="h-4 w-4" strokeWidth={1.5} />
        </Button>
      </form>
    </Card>
  );
}
```

- [ ] **Step 3: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(assistant): chat thread + message bubbles + typing indicator"
```

---

## Task 4 — Replace `/assistant` placeholder with the chat experience

**Files:**
- Modify: `src/app/(employee)/assistant/page.tsx`

Keep the seeded suggestions as a "Quick ideas" rail beneath the chat so the page still feels populated, but lead with the live thread.

- [ ] **Step 1: Replace `src/app/(employee)/assistant/page.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { AssistantThread } from "@/components/employee/assistant/assistant-thread";

export const metadata = { title: "Assistant — Golden Hands" };

export default async function AssistantPage() {
  const user = await requireUser();
  const suggestions = await prisma.assistantSuggestion.findMany({ take: 4 });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Wellness assistant</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Small habits, big shifts.</h1>
        <p className="mt-3 text-brand-ink-soft">Tell me how you&apos;re feeling and I&apos;ll suggest something that fits your day.</p>
      </div>

      <AssistantThread userName={user.name} />

      <div>
        <p className="text-eyebrow text-brand-ink-soft mb-3">Quick ideas</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {suggestions.map(s => (
            <Card key={s.id} className="p-5">
              <Badge variant="lavender" className="mb-2 capitalize">{s.category}</Badge>
              <p className="font-medium text-brand-ink">{s.title}</p>
              <p className="mt-1 text-sm text-brand-ink-soft leading-relaxed">{s.body}</p>
            </Card>
          ))}
        </div>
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
  -d '{"email":"sara@atlaslabs.co","password":"demo"}' > /dev/null

echo "Assistant page renders thread:"
curl -s -b "$COOKIE" http://localhost:3000/assistant | grep -c "wellness assistant"

echo "Suggest API returns a reply:"
curl -s -b "$COOKIE" -X POST http://localhost:3000/api/assistant/suggest \
  -H "Content-Type: application/json" \
  -d '{"message":"I feel stressed"}' | head -c 300
echo

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE"
```

Expected: first count >= 1 (matches "wellness assistant"); the suggest call prints JSON with `"suggestion"` and `"reply"`.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(employee): replace assistant placeholder with live chat thread"
```

---

## Task 5 — `POST /api/checkout/[plan]` with tests

**Files:**
- Create: `src/app/api/checkout/[plan]/route.ts`
- Create: `tests/api-checkout.test.ts`

Validates the plan slug exists in the `Plan` table, simulates a 1.5 s charge, returns success. No auth gate (the marketing checkout is reachable pre-login in this prototype), but it does verify the slug.

- [ ] **Step 1: Write failing test at `tests/api-checkout.test.ts`**

```ts
import { describe, it, expect, beforeAll } from "vitest";
import { runSeed } from "../prisma/seed";
import { POST } from "@/app/api/checkout/[plan]/route";

beforeAll(async () => {
  await runSeed();
});

describe("POST /api/checkout/[plan]", () => {
  it("succeeds for a known plan slug", async () => {
    const res = await POST(
      new Request("http://localhost/api/checkout/team", { method: "POST", body: JSON.stringify({}) }),
      { params: Promise.resolve({ plan: "team" }) },
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(typeof data.confirmationId).toBe("string");
    expect(data.confirmationId.length).toBeGreaterThan(0);
  });

  it("returns 404 for an unknown plan slug", async () => {
    const res = await POST(
      new Request("http://localhost/api/checkout/not-a-plan", { method: "POST", body: JSON.stringify({}) }),
      { params: Promise.resolve({ plan: "not-a-plan" }) },
    );
    expect(res.status).toBe(404);
  });
});
```

- [ ] **Step 2: Confirm failure**

```bash
npm test -- api-checkout
```

- [ ] **Step 3: Create `src/app/api/checkout/[plan]/route.ts`**

```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ plan: string }> },
) {
  const { plan } = await params;
  const found = await prisma.plan.findUnique({ where: { slug: plan } });
  if (!found) return NextResponse.json({ error: "Unknown plan" }, { status: 404 });

  // Simulate a payment processor round-trip.
  await new Promise(r => setTimeout(r, 1500));

  const confirmationId = `GH-${Date.now().toString(36).toUpperCase()}`;
  return NextResponse.json({ ok: true, confirmationId, plan: found.slug });
}
```

- [ ] **Step 4: Confirm pass + full suite + commit**

```bash
npm test -- api-checkout
npm test
git add -A
git commit -m "feat(api): /api/checkout/[plan] fake processor + tests"
```

Expected: api-checkout 2 cases pass; full suite ~67.

---

## Task 6 — `CheckoutForm` client island

**Files:**
- Create: `src/components/checkout/checkout-form.tsx`

Stripe-shaped card form. Fakes processing via the route, then flips to a success panel. Card fields are presentational only (no validation beyond "not empty").

- [ ] **Step 1: Create `src/components/checkout/checkout-form.tsx`**

```tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { Lock, Check, CreditCard } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { apiPost } from "@/lib/api-client";
import { formatMad } from "@/lib/format";

type Props = {
  planSlug: string;
  planName: string;
  priceLabel: string;       // e.g. "6,500 MAD" or "Custom"
  amountMad: number | null; // null = custom/enterprise
};

export function CheckoutForm({ planSlug, planName, priceLabel, amountMad }: Props) {
  const [card, setCard] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [country, setCountry] = useState("MA");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const canPay = card.trim() && exp.trim() && cvc.trim() && !processing;

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (!canPay) return;
    setProcessing(true);
    try {
      const data = await apiPost<{ confirmationId: string }>(`/api/checkout/${planSlug}`, {});
      setDone(data.confirmationId);
    } catch {
      setProcessing(false);
    }
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Card className="p-8 text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
            className="mx-auto h-16 w-16 rounded-full bg-status-success/20 grid place-items-center"
          >
            <Check className="h-8 w-8 text-status-success" strokeWidth={2} />
          </motion.div>
          <h2 className="font-display text-display-card text-brand-ink mt-5">You&apos;re all set.</h2>
          <p className="mt-2 text-brand-ink-soft text-sm">
            {planName} is active. Confirmation <span className="font-mono text-brand-ink">{done}</span>.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild><Link href="/dashboard">Go to dashboard</Link></Button>
            <Button asChild variant="secondary"><Link href="/">Back to home</Link></Button>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <Card className="p-8">
      <form onSubmit={pay} className="space-y-5">
        <div>
          <Label htmlFor="card">Card number</Label>
          <div className="relative">
            <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="card" inputMode="numeric" placeholder="4242 4242 4242 4242" value={card} onChange={e => setCard(e.target.value)} className="pl-11" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="exp">Expiry</Label>
            <Input id="exp" placeholder="MM / YY" value={exp} onChange={e => setExp(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="cvc">CVC</Label>
            <Input id="cvc" inputMode="numeric" placeholder="123" value={cvc} onChange={e => setCvc(e.target.value)} />
          </div>
        </div>
        <div>
          <Label htmlFor="country">Country</Label>
          <select
            id="country" value={country} onChange={e => setCountry(e.target.value)}
            className="h-11 w-full rounded-2xl bg-surface-sunken border border-transparent px-4 text-[15px] text-brand-ink focus:outline-none focus:border-brand-lavender focus:ring-4 focus:ring-brand-lavender/20"
          >
            <option value="MA">Morocco</option>
            <option value="FR">France</option>
            <option value="ES">Spain</option>
            <option value="US">United States</option>
          </select>
        </div>
        <Button type="submit" className="w-full gap-2" disabled={!canPay}>
          {processing ? "Processing…" : <><Lock className="h-4 w-4" strokeWidth={1.5} /> Pay {amountMad ? formatMad(amountMad) : priceLabel}</>}
        </Button>
        <p className="text-xs text-brand-ink-soft/70 text-center inline-flex items-center gap-1 justify-center w-full">
          <Lock className="h-3 w-3" strokeWidth={1.5} /> Secured by Golden Hands · This is a demo. No card is charged.
        </p>
      </form>
    </Card>
  );
}
```

- [ ] **Step 2: Typecheck and commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(checkout): Stripe-shaped card form with fake processing + success state"
```

---

## Task 7 — `/checkout/[plan]` page + pricing CTA wiring

**Files:**
- Create: `src/app/checkout/[plan]/page.tsx`
- Modify: `src/components/marketing/pricing-cards.tsx`

Note: `checkout` lives at the **app root** (`src/app/checkout/...`), NOT inside `(employee)` or `(admin)` route groups — it must be reachable from the public marketing site without auth and without the dashboard chrome.

- [ ] **Step 1: Create `src/app/checkout/[plan]/page.tsx`**

```tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";
import { prisma } from "@/lib/db";
import { Logo } from "@/components/shared/logo";
import { Orbs } from "@/components/shared/orbs";
import { Card } from "@/components/ui/card";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { formatMad } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ plan: string }> }) {
  const { plan } = await params;
  const found = await prisma.plan.findUnique({ where: { slug: plan } });
  return { title: `Checkout — ${found?.name ?? "Plan"} · Golden Hands` };
}

export default async function CheckoutPage({ params }: { params: Promise<{ plan: string }> }) {
  const { plan } = await params;
  const found = await prisma.plan.findUnique({ where: { slug: plan } });
  if (!found) notFound();

  const priceLabel = found.priceMad == null ? "Custom" : formatMad(found.priceMad);
  const intervalLabel = found.interval === "month" ? "per month" : found.interval === "session" ? "per session" : "";
  const features = found.features.split("\n").filter(Boolean);

  return (
    <div className="min-h-screen bg-surface-base">
      <header className="border-b border-surface-border">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-5 flex items-center justify-between">
          <Logo />
          <Link href="/pricing" className="text-sm text-brand-ink-soft hover:text-brand-ink transition">← Back to pricing</Link>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <Orbs intensity="soft" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 py-12 grid lg:grid-cols-2 gap-10 items-start">
          {/* Left: order summary */}
          <div>
            <p className="text-eyebrow text-brand-lavender-ink">Checkout</p>
            <h1 className="font-display text-display-section text-brand-ink mt-2">{found.name}</h1>
            <p className="mt-2 text-brand-ink-soft">
              <span className="font-display text-3xl text-brand-ink">{priceLabel}</span>
              {intervalLabel && <span className="text-sm text-brand-ink-soft ml-2">{intervalLabel}</span>}
            </p>
            <Card className="mt-6 p-6">
              <p className="text-eyebrow text-brand-ink-soft mb-3">What&apos;s included</p>
              <ul className="space-y-2">
                {features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-brand-ink-soft">
                    <Check className="h-4 w-4 text-status-success mt-0.5 shrink-0" strokeWidth={1.5} /> {f}
                  </li>
                ))}
              </ul>
            </Card>
            <p className="mt-4 text-xs text-brand-ink-soft/70">
              Two-week free trial included. You can cancel anytime before it ends.
            </p>
          </div>

          {/* Right: payment form */}
          <CheckoutForm
            planSlug={found.slug}
            planName={found.name}
            priceLabel={priceLabel}
            amountMad={found.priceMad}
          />
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Wire the pricing CTAs to checkout**

Read the current `src/components/marketing/pricing-cards.tsx`. The three CTAs currently point at `/sign-up` and `/for-companies`. Update them:
- "Pay per session" card → keep `ctaHref="/sign-up"` (per-session has no single checkout; it routes into the app). **Leave unchanged.**
- "Team Plan" card → change `ctaHref="/sign-up"` to `ctaHref="/checkout/team"`.
- "Enterprise" card → keep `ctaHref="/for-companies"` (talk to sales). **Leave unchanged.**

Make the single edit: in the `PricingCards` component, find the Team `PriceCard` and change its `ctaHref` prop from `"/sign-up"` to `"/checkout/team"`.

```tsx
      <PriceCard
        highlighted
        name="Team Plan"
        priceLabel={formatMad(team.priceMad ?? 0)}
        sublabel="per month, up to 25 employees"
        features={team.features.split("\n")}
        ctaLabel="Start free trial"
        ctaHref="/checkout/team"
      />
```

- [ ] **Step 3: Typecheck + curl e2e**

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

echo "T1 — /checkout/team renders (public, no auth):"
curl -s http://localhost:3000/checkout/team | grep -c "Team Plan"

echo "T2 — /checkout/per-session-30 renders:"
curl -s http://localhost:3000/checkout/per-session-30 | grep -c "Checkout"

echo "T3 — /checkout/bogus is 404:"
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/checkout/bogus

echo "T4 — checkout API succeeds for team:"
curl -s -X POST http://localhost:3000/api/checkout/team -H "Content-Type: application/json" -d '{}' | head -c 200
echo

echo "T5 — pricing page Team CTA points at /checkout/team:"
curl -s http://localhost:3000/pricing | grep -c "/checkout/team"

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE"
```

Expected: T1 >= 1, T2 >= 1, T3 = 404, T4 prints `{"ok":true,...}`, T5 >= 1.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(checkout): /checkout/[plan] page + wire Team pricing CTA"
```

---

## Task 8 — Shared `MobileNav` bottom-sheet drawer + wire both topbars

**Files:**
- Create: `src/components/shared/mobile-nav.tsx`
- Modify: `src/components/employee/employee-topbar.tsx`
- Modify: `src/components/admin/admin-topbar.tsx`

The previously-inert hamburger buttons in both topbars become triggers for a bottom-sheet drawer. The drawer takes a `variant` (`employee` | `admin`) to render the right nav links and includes a sign-out action.

- [ ] **Step 1: Create `src/components/shared/mobile-nav.tsx`**

```tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Home, Calendar, Heart, ListChecks, Sparkles, Users, LayoutDashboard, Activity, FileText, Wallet, LogOut } from "lucide-react";
import { Sheet, SheetTrigger, SheetContent, SheetClose } from "@/components/ui/sheet";
import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const EMPLOYEE_LINKS = [
  { href: "/dashboard",  label: "Home",       icon: Home },
  { href: "/book",       label: "Book",       icon: Calendar },
  { href: "/mood",       label: "Mood",       icon: Heart },
  { href: "/sessions",   label: "Sessions",   icon: ListChecks },
  { href: "/assistant",  label: "Assistant",  icon: Sparkles },
  { href: "/therapists", label: "Therapists", icon: Users },
];

const ADMIN_LINKS = [
  { href: "/admin",         label: "Overview", icon: LayoutDashboard },
  { href: "/admin/team",    label: "Team",     icon: Users },
  { href: "/admin/burnout", label: "Burnout",  icon: Activity },
  { href: "/admin/reports", label: "Reports",  icon: FileText },
  { href: "/admin/budget",  label: "Budget",   icon: Wallet },
];

export function MobileNav({ variant }: { variant: "employee" | "admin" }) {
  const pathname = usePathname();
  const links = variant === "admin" ? ADMIN_LINKS : EMPLOYEE_LINKS;
  const accentActive = variant === "admin" ? "bg-brand-gold/15 text-brand-gold-ink" : "bg-brand-lavender/15 text-brand-lavender-ink";

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="lg:hidden h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="space-y-2">
        <div className="flex items-center gap-2 mb-4">
          <Logo />
          {variant === "admin" && <Badge variant="gold">Admin</Badge>}
        </div>
        <nav className="grid gap-1">
          {links.map(l => {
            const active = pathname === l.href || pathname?.startsWith(l.href + "/");
            return (
              <SheetClose asChild key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition",
                    active ? accentActive : "text-brand-ink-soft hover:bg-surface-sunken hover:text-brand-ink",
                  )}
                >
                  <l.icon className="h-4 w-4" strokeWidth={1.5} />
                  {l.label}
                </Link>
              </SheetClose>
            );
          })}
        </nav>
        <form action="/api/auth/sign-out" method="POST" className="pt-2 border-t border-surface-border mt-2">
          <button
            type="submit"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-brand-ink-soft hover:bg-surface-sunken w-full transition"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} /> Sign out
          </button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
```

- [ ] **Step 2: Wire it into `src/components/employee/employee-topbar.tsx`**

Read the current file. Replace the inert hamburger `<button>` (the one with `aria-label="Open menu"`) with `<MobileNav variant="employee" />`, and add the import `import { MobileNav } from "@/components/shared/mobile-nav";`. Remove the now-unused `Menu` import if it's no longer referenced elsewhere in the file.

The block to replace looks like:
```tsx
          <button
            type="button"
            className="lg:hidden h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          </button>
```
becomes:
```tsx
          <MobileNav variant="employee" />
```

- [ ] **Step 3: Wire it into `src/components/admin/admin-topbar.tsx`**

Same change: replace the inert hamburger `<button>` with `<MobileNav variant="admin" />`, add the import, drop the unused `Menu` import if no longer referenced.

- [ ] **Step 4: Typecheck + lint + curl**

```bash
npx tsc --noEmit
npm run lint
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
  -d '{"email":"sara@atlaslabs.co","password":"demo"}' > /dev/null
echo "Employee dashboard still renders (mobile nav present):"
curl -s -b "$COOKIE" http://localhost:3000/dashboard | grep -c "Open menu"
kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE"
```

Expected: count >= 1 (the drawer trigger's `aria-label="Open menu"` is in the DOM).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(mobile): shared bottom-sheet nav drawer wired into both shells"
```

---

## Task 9 — README refresh

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Replace `README.md` with the full final version**

```md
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
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "docs: refresh README with Phase 5 features, routes, demo script"
```

---

## Task 10 — Phase 5 acceptance gate + final verification

- [ ] **Step 1: Full verification suite**

```bash
npm run typecheck
npm test
npm run lint
npm run build 2>&1 | tail -45
```

Expected: typecheck zero; tests ~67 passing (55 from Phase 4 + 6 assistant + 4 api-assistant + 2 api-checkout); lint clean; build succeeds. Route table must include `/assistant`, `/checkout/[plan]`, `/api/assistant/suggest`, `/api/checkout/[plan]` plus all prior routes.

- [ ] **Step 2: End-to-end Phase 5 acceptance via curl**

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

echo "T1 — Assistant chat page:"
curl -s -b "$COOKIE" http://localhost:3000/assistant | grep -c "Small habits"

echo "T2 — Assistant suggest (stress → suggestion + reply):"
curl -s -b "$COOKIE" -X POST http://localhost:3000/api/assistant/suggest \
  -H "Content-Type: application/json" -d '{"message":"I feel stressed and overwhelmed"}' | grep -c '"reply"'

echo "T3 — Checkout page (public):"
curl -s http://localhost:3000/checkout/team | grep -c "What"

echo "T4 — Checkout API success:"
curl -s -X POST http://localhost:3000/api/checkout/team -H "Content-Type: application/json" -d '{}' | grep -c '"ok":true'

echo "T5 — Unknown plan 404:"
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/checkout/nope

echo "T6 — Pricing Team CTA → checkout:"
curl -s http://localhost:3000/pricing | grep -c "/checkout/team"

echo "T7 — Mobile nav trigger present on dashboard + admin:"
curl -s -b "$COOKIE" http://localhost:3000/dashboard | grep -c "Open menu"
COOKIE2=$(mktemp)
curl -s -c "$COOKIE2" -X POST http://localhost:3000/api/auth/sign-in \
  -H "Content-Type: application/json" -d '{"email":"karim@atlaslabs.co","password":"demo"}' > /dev/null
curl -s -b "$COOKIE2" http://localhost:3000/admin | grep -c "Open menu"

echo "T8 — Forbidden vocab across new surfaces (each must be 0):"
ALL=$(mktemp)
curl -s -b "$COOKIE" http://localhost:3000/assistant >> "$ALL"
curl -s http://localhost:3000/checkout/team >> "$ALL"
curl -s http://localhost:3000/checkout/per-session-60 >> "$ALL"
for term in "wellness center" "Swedish" "deep tissue" "at home" "find a therapist near you" "massage type" "choose your massage"; do
  cnt=$(grep -i -o "$term" "$ALL" | wc -l)
  echo "  '$term': $cnt"
done

kill $DEV_PID 2>/dev/null || true
sleep 1
rm -f .dev.log "$COOKIE" "$COOKIE2" "$ALL"
```

Pass criteria: T1 >= 1, T2 >= 1, T3 >= 1, T4 >= 1, T5 = 404, T6 >= 1, T7 both >= 1, T8 all 0.

- [ ] **Step 3: Mobile viewport note**

The curl checks confirm the mobile nav trigger is in the DOM. A reviewer with a browser should additionally resize to 375px and confirm: (a) sidebars are hidden, (b) the hamburger opens the bottom sheet, (c) the booking wizard, dashboard grid, and admin tables reflow to single-column without horizontal scroll. This is a manual check — note it in the report; do not block the tag on it since the responsive classes (`hidden lg:flex`, `grid-cols-*` with `lg:` breakpoints) were built in from Phase 1.

- [ ] **Step 4: Commit + tag**

```bash
git add -A
git commit -m "docs: Phase 5 acceptance verification" --allow-empty
git tag phase-5-complete
git log --oneline | head -15
git tag --list
```

---

## Self-review (by plan author)

**Spec coverage (Phase 5 sections):**

| Spec section | Task(s) |
|---|---|
| §6 Mock services — AI assistant (selects from `AssistantSuggestion` by trigger) | Tasks 1, 2 |
| §6 Mock services — payments (Stripe lookalike, 1.5 s fake success) | Tasks 5, 6, 7 |
| §8 `/assistant` (chat UI, contextual suggestion cards as seeds) | Tasks 3, 4 |
| §8 `/checkout/[plan]` (two-column, card form, country selector, fake success + confetti-style entrance) | Tasks 6, 7 |
| §9 Cross-cutting — mobile (sidebars collapse to bottom-sheet drawer) | Task 8 |
| §11 Wording lock-in | Hard-coded copy in Tasks 3, 4, 6, 7 — no forbidden terms |
| §12 out-of-scope items now built (assistant + checkout + mobile) | Tasks 1-8 |

**Out-of-phase (still deferred, matches spec §12):** real LLM, real Stripe, real Clerk, i18n runtime, native apps.

**Placeholder scan:** No "TBD"/"TODO"/"fill in"/"similar to Task N". Every code step has full code. The two "MODIFY" tasks (pricing-cards CTA, topbar hamburgers) specify the exact before/after blocks.

**Type / method consistency:**
- `Trigger`, `Suggestion` (Task 1) consumed by `/api/assistant/suggest` (Task 2).
- `pickTrigger`, `empatheticReply` (Task 1) called in Task 2.
- `ChatMessage` type (Task 3, `assistant-message.tsx`) consumed by `assistant-thread.tsx` (Task 3).
- `apiPost` (Phase 2) used in `assistant-thread.tsx` (Task 3) and `checkout-form.tsx` (Task 6).
- `formatMad` (Phase 1) used in Tasks 6, 7.
- `Sheet`/`SheetTrigger`/`SheetContent`/`SheetClose` (Phase 1 ui) used by `MobileNav` (Task 8) — `SheetClose` with `asChild` wraps each link so navigation closes the drawer.
- `Plan` table (`slug`, `name`, `priceMad`, `interval`, `features`) read by checkout page (Task 7) and checkout API (Task 5) — field names match the Phase 1 schema.

**Forbidden vocabulary scan:** No "wellness center", "spa", "Swedish", "deep tissue", "at home", "find a therapist near you", "massage type", "choose your massage" in any code step. Assistant starters use "book a massage" / "reset" — both spec-blessed. Checkout uses plan names from the DB ("Team Plan", "30-Minute Session", etc.).

**Sheet `side="bottom"` check:** The Phase 1 `Sheet` primitive supports `side="bottom"` (verified in the Phase 1 plan Task 12 — the `SheetContent` positions bottom with `rounded-t-4xl` and `data-[state=open]:slide-in-from-bottom`). `MobileNav` uses it correctly.

**Checkout placement:** `/checkout/[plan]` is at the app root, not in a route group, so it bypasses both the marketing layout and the dashboard shells — it has its own minimal header. This is intentional: checkout is reachable from public pricing without a dashboard sidebar.

**Test-isolation note:** `tests/api-checkout.test.ts` and `tests/api-assistant.test.ts` both call `runSeed()` in `beforeAll`. With `fileParallelism: false` (set in Phase 2) they run serially against the shared SQLite DB — no race. The checkout route's real `setTimeout(1500)` runs inside the test; that adds ~1.5 s to the suite for the one success case. Acceptable.

---

## Acceptance criteria (Phase 5)

After `npm run db:reset && npm run dev`:

1. **`/assistant`** (signed in as Sara) renders a chat thread with a welcome message and starter chips; typing "I feel stressed" (or tapping a chip) produces a typing indicator then an assistant reply containing a real suggestion; if the suggestion has an action, a "Book a Massage" button appears.
2. **`POST /api/assistant/suggest`** returns `{ suggestion, reply }` for any non-empty message, 400 for empty, 401 for anonymous.
3. **`/checkout/team`** renders publicly (no auth) with an order summary (plan name, MAD price, included features) and a Stripe-shaped card form.
4. Filling the card form and clicking **Pay** shows a processing state, then a success panel with a confirmation id and "Go to dashboard" / "Back to home" buttons.
5. **`POST /api/checkout/[plan]`** returns `{ ok: true, confirmationId }` for a known slug, 404 for an unknown slug.
6. The **Team plan** pricing CTA links to `/checkout/team`; per-session and enterprise CTAs are unchanged.
7. On **mobile width**, both the employee and admin shells hide the sidebar and show a hamburger that opens a bottom-sheet drawer with the correct nav links + sign-out; tapping a link navigates and closes the drawer.
8. `npm run typecheck`, `npm test` (~67 tests), `npm run lint`, `npm run build` all pass.
9. Forbidden-vocabulary scan across `/assistant` and the checkout pages returns 0 real matches.
10. README reflects all five phases, the full route list, and the demo script.
11. Tag `phase-5-complete` exists.

---

**End of Phase 5 plan.** This completes the Golden Hands Wellness prototype — five phases, marketing through admin through assistant and checkout, fully responsive, all mocked services behind production-shaped interfaces.
