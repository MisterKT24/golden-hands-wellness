# Phase 1 — Foundation and Marketing Site

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the Next.js application, establish the full design system, set up Prisma + seed data + mock auth shim, and ship the complete marketing site (landing, pricing, for-companies, for-employees) plus sign-in / sign-up screens — all polished and seeded.

**Architecture:** Single Next.js 15 App Router app with route groups. Tailwind CSS v4 with CSS-variable design tokens for light/dark theming. shadcn-style primitives restyled to the brand. Prisma + SQLite as the local database. Framer Motion for transitions and ambient motion. Cookie-based mock auth shim that emulates Clerk's shape.

**Tech Stack:** Next.js 15 · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Prisma · SQLite · shadcn/ui · Radix · Lucide icons · Recharts (installed, used later phases) · Vitest (unit tests) · DM Serif Display · Manrope.

**Spec:** `docs/superpowers/specs/2026-05-28-golden-hands-wellness-design.md`

**Phase scope:** Sections 1–4, 6 (auth + mock services only), 7 (seed), 11 (wording lock-in) of the spec. Specifically:
- Project scaffolding + tooling
- Theme tokens, fonts, dark mode
- Prisma schema + initial migration + seed script
- Mock auth shim + format utilities (tested)
- UI primitive library (Button, Card, Input, Badge, Avatar, Dialog, Sheet, Tabs, Accordion)
- Marketing layout (nav + footer + theme toggle)
- Landing page (all 10 sections)
- Pricing page
- For-companies page
- For-employees page
- Sign-in + sign-up pages (working mock auth — credentials produce sessions)

**Out of phase scope:** Employee shell, booking wizard, admin shell, AI assistant, checkout page, mood/sessions/therapists pages.

---

## File structure to be created in this phase

```
golden-hands-wellness/
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.ts
├── postcss.config.mjs
├── tailwind.config.ts                      # tokens, fonts, animation
├── vitest.config.ts
├── .env.example                            # documents the (zero) required vars
├── README.md                               # quick-start
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── public/
│   ├── golden-hands-logo.png               # user-provided
│   └── golden-hands-mark.svg               # fallback inline SVG of the mark
│
├── src/
│   ├── app/
│   │   ├── globals.css                     # CSS-variable theme tokens + base
│   │   ├── layout.tsx                      # root layout (fonts, theme provider)
│   │   ├── (marketing)/
│   │   │   ├── layout.tsx                  # marketing nav + footer
│   │   │   ├── page.tsx                    # /
│   │   │   ├── pricing/page.tsx            # /pricing
│   │   │   ├── for-companies/page.tsx      # /for-companies
│   │   │   └── for-employees/page.tsx      # /for-employees
│   │   ├── (auth)/
│   │   │   ├── layout.tsx                  # split-screen auth shell
│   │   │   ├── sign-in/page.tsx            # /sign-in
│   │   │   └── sign-up/page.tsx            # /sign-up
│   │   └── api/
│   │       └── auth/
│   │           ├── sign-in/route.ts        # POST – sets cookie
│   │           └── sign-out/route.ts       # POST – clears cookie
│   │
│   ├── components/
│   │   ├── ui/                             # design-system primitives
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── accordion.tsx
│   │   │   └── glass.tsx                   # <Glass> wrapper utility
│   │   ├── marketing/
│   │   │   ├── marketing-nav.tsx
│   │   │   ├── marketing-footer.tsx
│   │   │   ├── hero.tsx
│   │   │   ├── dashboard-peek.tsx          # tilted SVG/HTML mockup beside hero
│   │   │   ├── trusted-by.tsx
│   │   │   ├── for-employees-section.tsx
│   │   │   ├── for-companies-section.tsx
│   │   │   ├── how-it-works.tsx
│   │   │   ├── pricing-cards.tsx           # reused by landing + /pricing
│   │   │   ├── testimonials.tsx
│   │   │   ├── faq.tsx
│   │   │   ├── cta-band.tsx
│   │   │   └── pricing-comparison-table.tsx
│   │   └── shared/
│   │       ├── logo.tsx                    # <Logo /> + <LogoMark />
│   │       ├── theme-toggle.tsx
│   │       └── orbs.tsx                    # decorative animated gradient orbs
│   │
│   └── lib/
│       ├── auth.ts                         # mock Clerk-shaped auth
│       ├── db.ts                           # Prisma client singleton
│       ├── format.ts                       # MAD currency, dates, durations
│       ├── motion.ts                       # framer-motion presets
│       ├── theme.ts                        # ThemeProvider + useTheme hook
│       └── cn.ts                           # className helper
│
└── tests/
    ├── format.test.ts
    ├── auth.test.ts
    └── seed.test.ts
```

---

## Task 1 — Initialize Next.js project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `.gitignore`, `.env.example`

- [ ] **Step 1: Scaffold the Next.js app non-interactively**

Run from `C:\Users\djnam\golden-hands-wellness`:

```bash
npx create-next-app@latest . --typescript --tailwind --app --eslint --src-dir --import-alias "@/*" --use-npm --no-turbopack --skip-install --yes
```

Expected: creates `src/app/`, `tailwind.config.ts`, `next.config.ts`, `tsconfig.json`, `package.json`. The existing `docs/` folder is preserved.

If the scaffolder refuses because the directory is non-empty, force it by temporarily moving `docs/` aside and back:

```bash
mv docs ../_gh_docs_tmp
npx create-next-app@latest . --typescript --tailwind --app --eslint --src-dir --import-alias "@/*" --use-npm --no-turbopack --skip-install --yes
mv ../_gh_docs_tmp docs
```

- [ ] **Step 2: Install runtime dependencies**

```bash
npm install \
  framer-motion@^11 \
  @prisma/client@^5 \
  prisma@^5 \
  lucide-react@^0.460 \
  clsx@^2 \
  tailwind-merge@^2 \
  class-variance-authority@^0.7 \
  @radix-ui/react-dialog@^1 \
  @radix-ui/react-tabs@^1 \
  @radix-ui/react-accordion@^1 \
  @radix-ui/react-slot@^1 \
  recharts@^2 \
  zod@^3
```

- [ ] **Step 3: Install dev dependencies**

```bash
npm install -D \
  vitest@^2 \
  @vitest/ui@^2 \
  @testing-library/react@^16 \
  @testing-library/jest-dom@^6 \
  jsdom@^25 \
  tsx@^4 \
  @types/node@^22
```

- [ ] **Step 4: Replace `package.json` scripts**

Open `package.json` and set the `scripts` block to:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:watch": "vitest",
  "db:setup": "prisma migrate dev --name init && tsx prisma/seed.ts",
  "db:seed": "tsx prisma/seed.ts",
  "db:studio": "prisma studio",
  "db:reset": "prisma migrate reset --force"
}
```

Also add at the bottom of `package.json`:

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

- [ ] **Step 5: Append project entries to `.gitignore`**

Append to `.gitignore`:

```
# Prisma
/prisma/dev.db
/prisma/dev.db-journal
/prisma/migrations/dev/

# Local
.env.local
.env
```

- [ ] **Step 6: Create `.env.example`**

```
# Golden Hands Wellness — no external services required.
# The DATABASE_URL is the only variable, and it points to a local SQLite file.
DATABASE_URL="file:./prisma/dev.db"
```

- [ ] **Step 7: Commit scaffolding**

```bash
git add -A
git commit -m "chore: scaffold Next.js app, install deps, configure scripts"
```

---

## Task 2 — Configure fonts, base styles, and CSS-variable theme tokens

**Files:**
- Create: `src/lib/cn.ts`
- Modify: `src/app/layout.tsx`, `src/app/globals.css`, `tailwind.config.ts`

- [ ] **Step 1: Create `src/lib/cn.ts`**

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 2: Replace `src/app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { DM_Serif_Display, Manrope } from "next/font/google";
import { ThemeProvider } from "@/lib/theme";
import "./globals.css";

const display = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Golden Hands Wellness — Free your mind",
  description:
    "Professional massage services delivered directly to you. Reduce burnout, boost retention.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <body className="font-sans bg-surface-base text-ink antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

(`ThemeProvider` is created in Task 4 — for now this import will error; that's fine, we wire it next.)

- [ ] **Step 3: Replace `src/app/globals.css`**

```css
@import "tailwindcss";

@theme {
  --font-display: var(--font-display), "DM Serif Display", serif;
  --font-sans:    var(--font-sans),    Manrope, system-ui, sans-serif;
}

:root {
  /* brand */
  --brand-blue:         #b6c7f0;
  --brand-blue-ink:     #7a8fc8;
  --brand-lavender:     #8b7fc4;
  --brand-lavender-ink: #6e62a8;
  --brand-gold:         #d4b78a;
  --brand-gold-ink:     #b89766;
  --brand-ink:          #2c2a4a;
  --brand-ink-soft:     #454168;

  /* surfaces — light */
  --surface-base:          #f9faff;
  --surface-raised:        #ffffff;
  --surface-sunken:        #eef2fb;
  --surface-border:        rgba(44, 42, 74, 0.08);
  --surface-border-strong: rgba(44, 42, 74, 0.16);

  /* status */
  --status-success: #7fb89c;
  --status-warning: #e0b86b;
  --status-danger:  #d18b8b;

  /* mood */
  --mood-great:    #7fb89c;
  --mood-good:     #a8cdb8;
  --mood-ok:       #c5b4ea;
  --mood-tired:    #e0b86b;
  --mood-stressed: #d18b8b;

  /* glass */
  --glass-bg:     rgba(255, 255, 255, 0.65);
  --glass-border: rgba(255, 255, 255, 0.5);
}

:root.dark {
  --surface-base:          #0f0e1f;
  --surface-raised:        #1a1830;
  --surface-sunken:        #13122a;
  --surface-border:        rgba(255, 255, 255, 0.08);
  --surface-border-strong: rgba(255, 255, 255, 0.16);

  --brand-ink:      #f5f3ff;
  --brand-ink-soft: #c9c5e0;

  --glass-bg:     rgba(15, 14, 31, 0.65);
  --glass-border: rgba(255, 255, 255, 0.08);
}

html, body { height: 100%; }
body {
  background: var(--surface-base);
  color: var(--brand-ink);
}

::selection { background: var(--brand-lavender); color: white; }

.glass {
  background: var(--glass-bg);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid var(--glass-border);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 4: Replace `tailwind.config.ts`**

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "var(--brand-blue)",
          "blue-ink": "var(--brand-blue-ink)",
          lavender: "var(--brand-lavender)",
          "lavender-ink": "var(--brand-lavender-ink)",
          gold: "var(--brand-gold)",
          "gold-ink": "var(--brand-gold-ink)",
          ink: "var(--brand-ink)",
          "ink-soft": "var(--brand-ink-soft)",
        },
        surface: {
          base: "var(--surface-base)",
          raised: "var(--surface-raised)",
          sunken: "var(--surface-sunken)",
          border: "var(--surface-border)",
          "border-strong": "var(--surface-border-strong)",
        },
        ink: "var(--brand-ink)",
        "ink-soft": "var(--brand-ink-soft)",
        status: {
          success: "var(--status-success)",
          warning: "var(--status-warning)",
          danger: "var(--status-danger)",
        },
        mood: {
          great: "var(--mood-great)",
          good: "var(--mood-good)",
          ok: "var(--mood-ok)",
          tired: "var(--mood-tired)",
          stressed: "var(--mood-stressed)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-hero":    ["clamp(48px, 7vw, 88px)", { lineHeight: "1.02", letterSpacing: "-0.02em" }],
        "display-section": ["clamp(36px, 4vw, 56px)", { lineHeight: "1.08", letterSpacing: "-0.015em" }],
        "display-card":    ["28px", { lineHeight: "1.15", letterSpacing: "-0.01em" }],
        eyebrow: ["11px", { lineHeight: "1.4", letterSpacing: "0.15em", fontWeight: "600" }],
      },
      borderRadius: {
        "2xl": "20px",
        "3xl": "28px",
        "4xl": "36px",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(44,42,74,0.04), 0 1px 2px rgba(44,42,74,0.03)",
        card: "0 8px 32px rgba(44,42,74,0.06), 0 1px 2px rgba(44,42,74,0.04)",
        lift: "0 16px 48px rgba(44,42,74,0.10), 0 2px 4px rgba(44,42,74,0.05)",
        "glow-lavender": "0 0 40px rgba(139,127,196,0.25)",
        "glow-gold": "0 0 32px rgba(212,183,138,0.30)",
      },
      keyframes: {
        "orb-float": {
          "0%,100%": { transform: "translate(0,0)" },
          "50%": { transform: "translate(20px,-20px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "orb-float": "orb-float 10s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
};

export default config;
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(design): theme tokens, fonts, dark-mode CSS variables"
```

---

## Task 3 — Vitest configuration and `lib/format.ts` with tests

**Files:**
- Create: `vitest.config.ts`, `tests/setup.ts`, `src/lib/format.ts`, `tests/format.test.ts`

- [ ] **Step 1: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    globals: true,
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
```

- [ ] **Step 2: Create `tests/setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 3: Write the failing tests at `tests/format.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { formatMad, formatDuration, formatSessionDate, formatSlotTime } from "@/lib/format";

describe("formatMad", () => {
  it("formats integers with MAD suffix", () => {
    expect(formatMad(180)).toBe("180 MAD");
    expect(formatMad(6500)).toBe("6,500 MAD");
  });
  it("never uses leading currency symbols", () => {
    expect(formatMad(300)).not.toContain("$");
    expect(formatMad(300)).not.toContain("€");
    expect(formatMad(300).startsWith("MAD")).toBe(false);
  });
});

describe("formatDuration", () => {
  it("renders minutes as '30 min' / '60 min'", () => {
    expect(formatDuration(30)).toBe("30 min");
    expect(formatDuration(60)).toBe("60 min");
  });
});

describe("formatSessionDate", () => {
  it("renders en-GB short month + day", () => {
    const d = new Date("2026-06-02T14:30:00Z");
    expect(formatSessionDate(d)).toMatch(/^\d{1,2} \w{3}$/); // "2 Jun"
  });
});

describe("formatSlotTime", () => {
  it("renders 24h HH:mm", () => {
    const d = new Date("2026-06-02T14:30:00");
    expect(formatSlotTime(d)).toBe("14:30");
  });
});
```

- [ ] **Step 4: Run tests, confirm failure**

```bash
npm test -- format
```

Expected: FAIL — module not found.

- [ ] **Step 5: Implement `src/lib/format.ts`**

```ts
export function formatMad(amount: number): string {
  return `${amount.toLocaleString("en-GB")} MAD`;
}

export function formatDuration(minutes: number): string {
  return `${minutes} min`;
}

export function formatSessionDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function formatSlotTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
```

- [ ] **Step 6: Run tests, confirm pass**

```bash
npm test -- format
```

Expected: PASS, 4 tests.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(lib): format helpers (MAD, duration, dates) with tests"
```

---

## Task 4 — Theme provider and toggle

**Files:**
- Create: `src/lib/theme.tsx`, `src/components/shared/theme-toggle.tsx`

- [ ] **Step 1: Create `src/lib/theme.tsx`**

```tsx
"use client";
import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";
type ThemeContext = { theme: Theme; setTheme: (t: Theme) => void; toggle: () => void };

const Ctx = createContext<ThemeContext | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    const saved = (localStorage.getItem("gh-theme") as Theme | null) ?? "light";
    setThemeState(saved);
    document.documentElement.classList.toggle("dark", saved === "dark");
  }, []);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem("gh-theme", t);
    document.documentElement.classList.toggle("dark", t === "dark");
  };

  return (
    <Ctx.Provider value={{ theme, setTheme, toggle: () => setTheme(theme === "light" ? "dark" : "light") }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
```

- [ ] **Step 2: Create `src/components/shared/theme-toggle.tsx`**

```tsx
"use client";
import { Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/cn";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className={cn(
        "relative h-9 w-9 rounded-full grid place-items-center text-brand-ink hover:bg-surface-sunken transition-colors",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {theme === "light" ? (
          <motion.span key="sun" initial={{ rotate: -45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 45, opacity: 0 }} transition={{ duration: 0.2 }}>
            <Sun className="h-4 w-4" strokeWidth={1.5} />
          </motion.span>
        ) : (
          <motion.span key="moon" initial={{ rotate: 45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -45, opacity: 0 }} transition={{ duration: 0.2 }}>
            <Moon className="h-4 w-4" strokeWidth={1.5} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
```

- [ ] **Step 3: Run typecheck + lint**

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(theme): light/dark provider, hook, toggle with motion"
```

---

## Task 5 — Motion presets

**Files:**
- Create: `src/lib/motion.ts`

- [ ] **Step 1: Create `src/lib/motion.ts`**

```ts
import type { Transition, Variants } from "framer-motion";

export const transitions = {
  soft: { type: "spring", stiffness: 280, damping: 28, mass: 0.7 } as Transition,
  page: { type: "spring", stiffness: 180, damping: 24 } as Transition,
  calm: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } as Transition,
};

export const fadeUp: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: transitions.page },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

export const stagger: Variants = {
  initial: {},
  animate: { transition: { delayChildren: 0.05, staggerChildren: 0.06 } },
};

export const cardHover = {
  whileHover: { y: -4, transition: transitions.soft },
  whileTap: { y: -2, transition: transitions.soft },
};
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(motion): shared framer-motion presets"
```

---

## Task 6 — Prisma schema, client singleton, initial migration

**Files:**
- Create: `prisma/schema.prisma`, `src/lib/db.ts`

- [ ] **Step 1: Create `prisma/schema.prisma`**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Company {
  id               String      @id @default(cuid())
  name             String
  logoUrl          String?
  plan             CompanyPlan @default(TEAM)
  monthlyBudgetMad Int         @default(6500)
  officeAddress    String
  employees        User[]
  bookings         Booking[]
  createdAt        DateTime    @default(now())
}

model User {
  id            String       @id @default(cuid())
  email         String       @unique
  name          String
  avatarUrl     String?
  role          Role         @default(EMPLOYEE)
  jobTitle      String?
  department    String?
  companyId     String
  company       Company      @relation(fields: [companyId], references: [id])
  stressLevel   Int          @default(3)
  preferences   String?
  moodEntries   MoodEntry[]
  bookings      Booking[]
  createdAt     DateTime     @default(now())
}

model Therapist {
  id              String         @id @default(cuid())
  name            String
  avatarUrl       String
  bio             String
  yearsExperience Int
  rating          Float          @default(4.8)
  reviewCount     Int            @default(0)
  languages       String
  basedIn         String
  availability    Availability[]
  bookings        Booking[]
  reviews         Review[]
}

model Availability {
  id          String    @id @default(cuid())
  therapistId String
  therapist   Therapist @relation(fields: [therapistId], references: [id])
  date        DateTime
  slotsJson   String
}

model Booking {
  id            String        @id @default(cuid())
  userId        String
  user          User          @relation(fields: [userId], references: [id])
  companyId     String
  company       Company       @relation(fields: [companyId], references: [id])
  therapistId   String
  therapist     Therapist     @relation(fields: [therapistId], references: [id])
  durationMin   Int
  priceMad      Int
  scheduledAt   DateTime
  status        BookingStatus @default(CONFIRMED)
  notes         String?
  review        Review?
  createdAt     DateTime      @default(now())
}

model Review {
  id          String    @id @default(cuid())
  bookingId   String    @unique
  booking     Booking   @relation(fields: [bookingId], references: [id])
  therapistId String
  therapist   Therapist @relation(fields: [therapistId], references: [id])
  rating      Int
  comment     String?
  createdAt   DateTime  @default(now())
}

model MoodEntry {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  mood        Mood
  stressLevel Int
  note        String?
  createdAt   DateTime @default(now())
}

model AssistantSuggestion {
  id          String  @id @default(cuid())
  category    String
  trigger     String
  title       String
  body        String
  actionLabel String?
  actionHref  String?
}

model Plan {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  priceMad    Int?
  interval    String?
  features    String
  highlighted Boolean  @default(false)
}

enum Role          { EMPLOYEE  ADMIN }
enum BookingStatus { CONFIRMED COMPLETED CANCELLED }
enum Mood          { GREAT GOOD OK TIRED STRESSED }
enum CompanyPlan   { SOLO TEAM ENTERPRISE }
```

- [ ] **Step 2: Create `src/lib/db.ts`**

```ts
import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = prisma;
```

- [ ] **Step 3: Create `.env.local`**

```
DATABASE_URL="file:./dev.db"
```

(Prisma resolves the SQLite path relative to `prisma/` so the file will be at `prisma/dev.db`.)

- [ ] **Step 4: Run initial migration**

```bash
npx prisma migrate dev --name init
```

Expected: creates `prisma/migrations/<timestamp>_init/`, generates the client, creates `prisma/dev.db`.

- [ ] **Step 5: Commit migration**

```bash
git add prisma/schema.prisma prisma/migrations/ src/lib/db.ts .env.example
git commit -m "feat(db): Prisma schema, client singleton, initial migration"
```

---

## Task 7 — Seed script with idempotency

**Files:**
- Create: `prisma/seed.ts`, `tests/seed.test.ts`

- [ ] **Step 1: Write the failing test at `tests/seed.test.ts`**

```ts
import { describe, it, expect, beforeAll } from "vitest";
import { prisma } from "@/lib/db";
import { runSeed } from "@/../prisma/seed";

describe("seed script", () => {
  beforeAll(async () => {
    await runSeed();
  });

  it("creates exactly 1 company (Atlas Labs)", async () => {
    const companies = await prisma.company.findMany();
    expect(companies).toHaveLength(1);
    expect(companies[0].name).toBe("Atlas Labs");
  });

  it("creates exactly 1 admin and 23 employees", async () => {
    const admins = await prisma.user.count({ where: { role: "ADMIN" } });
    const employees = await prisma.user.count({ where: { role: "EMPLOYEE" } });
    expect(admins).toBe(1);
    expect(employees).toBe(23);
  });

  it("creates 6 therapists", async () => {
    expect(await prisma.therapist.count()).toBe(6);
  });

  it("creates 4 plans with the correct slugs", async () => {
    const slugs = (await prisma.plan.findMany()).map(p => p.slug).sort();
    expect(slugs).toEqual(["enterprise", "per-session-30", "per-session-60", "team"]);
  });

  it("creates only valid bookings (durationMin/priceMad pairs)", async () => {
    const bookings = await prisma.booking.findMany();
    expect(bookings.length).toBeGreaterThan(50);
    for (const b of bookings) {
      expect([30, 60]).toContain(b.durationMin);
      if (b.durationMin === 30) expect(b.priceMad).toBe(180);
      if (b.durationMin === 60) expect(b.priceMad).toBe(300);
    }
  });

  it("is idempotent — running again produces the same counts", async () => {
    const before = await prisma.user.count();
    await runSeed();
    const after = await prisma.user.count();
    expect(after).toBe(before);
  });
});
```

- [ ] **Step 2: Run test, confirm failure**

```bash
npm test -- seed
```

Expected: FAIL — `runSeed` not exported.

- [ ] **Step 3: Implement `prisma/seed.ts`**

```ts
import { PrismaClient, Role, BookingStatus, Mood, CompanyPlan } from "@prisma/client";

const prisma = new PrismaClient();

const COMPANY_NAME = "Atlas Labs";
const OFFICE_ADDRESS = "Boulevard Anfa, Casablanca";

const employeeNames = [
  "Sara El Mansouri", "Youssef Alami", "Lina Berrada", "Mehdi Chraibi", "Nada Fassi",
  "Anas Idrissi", "Ines Lahlou", "Reda Naciri", "Houda Sefrioui", "Othmane Tahiri",
  "Imane Bennis", "Hamza Cherradi", "Layla Drissi", "Marouane Fihri", "Salwa Guessous",
  "Ayoub Haddaoui", "Khadija Janati", "Tarik Kettani", "Maryam Lazrak", "Walid Mernissi",
  "Ghita Ouazzani", "Bilal Sebti", "Yasmina Zeggwagh",
];

const therapistSeeds = [
  { name: "Yasmine Bennani",   bio: "Calm, intuitive bodywork. 7 years working with corporate teams.", years: 7, languages: "FR, AR, EN", basedIn: "Casablanca", rating: 4.9, reviewCount: 48, avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop" },
  { name: "Karim El Idrissi",  bio: "Sports & deep relaxation specialist. Trained in Paris.",          years: 9, languages: "FR, AR",     basedIn: "Rabat",      rating: 4.8, reviewCount: 62, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop" },
  { name: "Salma Tazi",        bio: "Gentle, restorative touch. Loves working in-office.",            years: 5, languages: "AR, EN",     basedIn: "Casablanca", rating: 4.9, reviewCount: 41, avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop" },
  { name: "Hicham Ouali",      bio: "Targeted neck/shoulder relief. 10 years experience.",            years: 10, languages: "FR, AR",    basedIn: "Casablanca", rating: 4.7, reviewCount: 55, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop" },
  { name: "Nour Cherkaoui",    bio: "Soft, methodical sessions. Trained in Berlin.",                  years: 6, languages: "FR, EN",     basedIn: "Rabat",      rating: 4.8, reviewCount: 39, avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop" },
  { name: "Omar Benjelloun",   bio: "Energetic, focused work. Helps reset between meetings.",         years: 8, languages: "FR, AR, EN", basedIn: "Casablanca", rating: 4.6, reviewCount: 51, avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop" },
];

const plans = [
  { slug: "per-session-30", name: "30-Minute Session", priceMad: 180,  interval: "session", highlighted: false, features: "Professional Office Massage\n30-minute session\nTherapist comes to you" },
  { slug: "per-session-60", name: "60-Minute Session", priceMad: 300,  interval: "session", highlighted: false, features: "Professional Office Massage\n60-minute session\nTherapist comes to you" },
  { slug: "team",           name: "Team Plan",         priceMad: 6500, interval: "month",   highlighted: true,  features: "Up to 25 employees\n20 sessions/month included\nWellness analytics dashboard\nBurnout monitoring\nDedicated support" },
  { slug: "enterprise",     name: "Enterprise",        priceMad: null, interval: "month",   highlighted: false, features: "Unlimited employees\nCustom session volume\nFull analytics suite\nSSO + advanced security\nDedicated success manager" },
];

const suggestions = [
  { trigger: "high-stress", category: "breathing", title: "Try a 4-7-8 breath cycle",      body: "Inhale 4 seconds, hold 7, exhale 8. Repeat three times. Resets your nervous system in under a minute.",           actionLabel: null,             actionHref: null },
  { trigger: "high-stress", category: "booking",   title: "Book a 30-minute reset",        body: "You've been at level 4 for three days. A short session this week could help.",                                  actionLabel: "Book a Massage", actionHref: "/book" },
  { trigger: "tired",       category: "break",     title: "Take a 5-minute walk",          body: "Step away from your screen. A short walk between meetings shifts your energy more than coffee.",                actionLabel: null,             actionHref: null },
  { trigger: "tired",       category: "stretch",   title: "Roll your shoulders",           body: "Slow shoulder rolls — five forward, five back. Releases tension you didn't know you were holding.",             actionLabel: null,             actionHref: null },
  { trigger: "midday",      category: "stretch",   title: "Neck stretch sequence",         body: "Drop your right ear to your right shoulder, hold 20 seconds. Switch. Repeat twice.",                            actionLabel: null,             actionHref: null },
  { trigger: "midday",      category: "break",     title: "Hydrate and look outside",      body: "A full glass of water and 30 seconds of looking at the horizon. Your eyes and brain will thank you.",          actionLabel: null,             actionHref: null },
  { trigger: "post-booking",category: "break",     title: "Prepare for your session",      body: "Try to wrap up tense work 10 minutes before. Arrive at your session already a little settled.",                actionLabel: null,             actionHref: null },
  { trigger: "post-booking",category: "breathing", title: "Box breathing before",          body: "Four seconds in, four seconds hold, four seconds out, four seconds hold. Five rounds before your session.",     actionLabel: null,             actionHref: null },
];

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export async function runSeed() {
  // wipe in dependency order
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.moodEntry.deleteMany();
  await prisma.assistantSuggestion.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.user.deleteMany();
  await prisma.therapist.deleteMany();
  await prisma.company.deleteMany();
  await prisma.plan.deleteMany();

  // plans
  for (const p of plans) await prisma.plan.create({ data: p });

  // assistant suggestions
  for (const s of suggestions) await prisma.assistantSuggestion.create({ data: s });

  // company
  const company = await prisma.company.create({
    data: { name: COMPANY_NAME, officeAddress: OFFICE_ADDRESS, plan: CompanyPlan.TEAM, monthlyBudgetMad: 6500 },
  });

  // admin
  const admin = await prisma.user.create({
    data: {
      email: "amine@atlaslabs.co",
      name: "Amine Bouazza",
      role: Role.ADMIN,
      jobTitle: "Head of People",
      department: "Operations",
      companyId: company.id,
      avatarUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=200&h=200&fit=crop",
      stressLevel: 2,
    },
  });

  // employees
  const departments = ["Engineering", "Design", "Operations"];
  const rand = rng(42);
  const employees = await Promise.all(
    employeeNames.map((name, i) =>
      prisma.user.create({
        data: {
          email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@atlaslabs.co`.replace(".@", "@"),
          name,
          role: Role.EMPLOYEE,
          jobTitle: ["Engineer", "Designer", "Manager", "Lead", "Analyst"][i % 5],
          department: departments[i % 3],
          companyId: company.id,
          avatarUrl: `https://i.pravatar.cc/200?img=${(i % 70) + 1}`,
          stressLevel: 2 + Math.floor(rand() * 3),  // 2..4
        },
      })
    )
  );

  // alias one well-known employee for demo
  const sara = employees[0]; // Sara El Mansouri
  await prisma.user.update({ where: { id: sara.id }, data: { email: "sara@atlaslabs.co" } });

  // therapists + availability
  const therapists = await Promise.all(
    therapistSeeds.map(t =>
      prisma.therapist.create({
        data: {
          name: t.name, avatarUrl: t.avatar, bio: t.bio,
          yearsExperience: t.years, languages: t.languages, basedIn: t.basedIn,
          rating: t.rating, reviewCount: t.reviewCount,
        },
      })
    )
  );

  // 60 days availability, weekdays only
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (const t of therapists) {
    for (let d = 0; d < 60; d++) {
      const date = new Date(today); date.setDate(today.getDate() + d - 30); // -30..+29
      const wd = date.getDay();
      if (wd === 0 || wd === 6) continue;
      const slotPool = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
      const count = 4 + Math.floor(rand() * 3); // 4..6
      const chosen = slotPool.sort(() => rand() - 0.5).slice(0, count).sort();
      await prisma.availability.create({
        data: { therapistId: t.id, date, slotsJson: JSON.stringify(chosen) },
      });
    }
  }

  // bookings — ~120 across last 60 days
  const allUsers = [...employees, admin];
  const bookings = [];
  for (let i = 0; i < 120; i++) {
    const user = allUsers[Math.floor(rand() * allUsers.length)];
    const therapist = therapists[Math.floor(rand() * therapists.length)];
    const daysAgo = Math.floor(rand() * 60) - 5; // -5..+54 (so some are upcoming)
    const date = new Date(today); date.setDate(today.getDate() - daysAgo);
    const hour = [9, 10, 11, 14, 15, 16, 17][Math.floor(rand() * 7)];
    date.setHours(hour, [0, 30][Math.floor(rand() * 2)], 0, 0);
    const isLong = rand() > 0.55;
    const durationMin = isLong ? 60 : 30;
    const priceMad = isLong ? 300 : 180;
    let status: BookingStatus = BookingStatus.COMPLETED;
    if (daysAgo < 0) status = BookingStatus.CONFIRMED;
    if (rand() < 0.05 && daysAgo > 0) status = BookingStatus.CANCELLED;
    bookings.push(
      await prisma.booking.create({
        data: {
          userId: user.id, companyId: company.id, therapistId: therapist.id,
          durationMin, priceMad, scheduledAt: date, status,
        },
      })
    );
  }

  // reviews on most completed bookings
  for (const b of bookings) {
    if (b.status !== BookingStatus.COMPLETED) continue;
    if (rand() < 0.25) continue;
    const rating = rand() < 0.05 ? 3 : rand() < 0.5 ? 4 : 5;
    await prisma.review.create({
      data: {
        bookingId: b.id, therapistId: b.therapistId, rating,
        comment: rating >= 4 ? "Felt great after. Will book again." : "Decent session.",
      },
    });
  }

  // mood entries — last 30 days, distributed
  const moods: Mood[] = ["GREAT", "GOOD", "OK", "TIRED", "STRESSED"];
  for (const u of allUsers.slice(0, 18)) {
    const daysWithEntry = 4 + Math.floor(rand() * 5); // 4..8 per user
    for (let i = 0; i < daysWithEntry; i++) {
      const d = new Date(today); d.setDate(today.getDate() - Math.floor(rand() * 30));
      d.setHours(9 + Math.floor(rand() * 8));
      // Mondays tilt worse, Fridays better
      const wd = d.getDay();
      let pool = moods;
      if (wd === 1) pool = ["OK", "TIRED", "STRESSED", "STRESSED", "TIRED"];
      if (wd === 5) pool = ["GREAT", "GOOD", "GOOD", "OK", "GREAT"];
      const mood = pool[Math.floor(rand() * pool.length)];
      const stressLevel = mood === "GREAT" ? 1 : mood === "GOOD" ? 2 : mood === "OK" ? 3 : mood === "TIRED" ? 4 : 5;
      await prisma.moodEntry.create({ data: { userId: u.id, mood, stressLevel, createdAt: d } });
    }
  }
}

async function main() {
  await runSeed();
  console.log("✓ Seed complete. Demo accounts:");
  console.log("   Employee : sara@atlaslabs.co     (pwd: any)");
  console.log("   Admin    : amine@atlaslabs.co    (pwd: any)");
}

// Run when invoked directly (npm run db:seed / db:setup)
const isDirect = import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("seed.ts");
if (isDirect) {
  main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
}
```

- [ ] **Step 4: Run the seed via the npm script**

```bash
npm run db:seed
```

Expected: prints "✓ Seed complete." with demo accounts.

- [ ] **Step 5: Run the seed tests, confirm pass**

```bash
npm test -- seed
```

Expected: PASS, 6 tests.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(db): idempotent seed with realistic Moroccan demo data + tests"
```

---

## Task 8 — Mock auth shim with tests

**Files:**
- Create: `src/lib/auth.ts`, `tests/auth.test.ts`, `src/app/api/auth/sign-in/route.ts`, `src/app/api/auth/sign-out/route.ts`

- [ ] **Step 1: Write the failing tests at `tests/auth.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { resolveRoleFromEmail } from "@/lib/auth";

describe("resolveRoleFromEmail", () => {
  it("returns ADMIN for emails containing 'admin'", () => {
    expect(resolveRoleFromEmail("amine@atlaslabs.co")).toBe("EMPLOYEE"); // explicit known admin handled in route
    expect(resolveRoleFromEmail("the.admin@x.co")).toBe("ADMIN");
    expect(resolveRoleFromEmail("ADMIN@x.co")).toBe("ADMIN");
  });
  it("returns EMPLOYEE for everything else", () => {
    expect(resolveRoleFromEmail("sara@atlaslabs.co")).toBe("EMPLOYEE");
    expect(resolveRoleFromEmail("anyone@anywhere.com")).toBe("EMPLOYEE");
  });
});
```

- [ ] **Step 2: Run test, confirm failure**

```bash
npm test -- auth
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create `src/lib/auth.ts`**

```ts
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import type { Role, User } from "@prisma/client";

const COOKIE = "gh_session";

export function resolveRoleFromEmail(email: string): Role {
  return email.toLowerCase().includes("admin") ? "ADMIN" : "EMPLOYEE";
}

export type Session = { userId: string; role: Role };

export async function getSession(): Promise<Session | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  try { return JSON.parse(raw) as Session; } catch { return null; }
}

export async function currentUser(): Promise<User | null> {
  const s = await getSession();
  if (!s) return null;
  return prisma.user.findUnique({ where: { id: s.userId } });
}

export async function requireUser(): Promise<User> {
  const u = await currentUser();
  if (!u) redirect("/sign-in");
  return u;
}

export async function requireAdmin(): Promise<User> {
  const u = await requireUser();
  if (u.role !== "ADMIN") redirect("/dashboard");
  return u;
}

export async function setSession(userId: string, role: Role) {
  (await cookies()).set(COOKIE, JSON.stringify({ userId, role }), {
    httpOnly: true, sameSite: "lax", path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}
```

- [ ] **Step 4: Run test, confirm pass**

```bash
npm test -- auth
```

Expected: PASS, 2 tests.

- [ ] **Step 5: Create `src/app/api/auth/sign-in/route.ts`**

```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { resolveRoleFromEmail, setSession } from "@/lib/auth";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { email } = parsed.data;
  const lower = email.toLowerCase();

  // Find or virtually create the demo session.
  // Known seed accounts route to their real DB rows. Unknown emails are
  // rejected so the demo always points to the seed company.
  const user = await prisma.user.findUnique({ where: { email: lower } });
  if (!user) {
    return NextResponse.json({ error: "No account. Try sara@atlaslabs.co or amine@atlaslabs.co." }, { status: 404 });
  }

  // role override: respect email pattern for fresh demo users; for seed users use DB row
  const role = user.role ?? resolveRoleFromEmail(lower);
  await setSession(user.id, role);

  return NextResponse.json({ ok: true, redirect: role === "ADMIN" ? "/admin" : "/dashboard" });
}
```

- [ ] **Step 6: Create `src/app/api/auth/sign-out/route.ts`**

```ts
import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";

export async function POST() {
  await clearSession();
  return NextResponse.json({ ok: true });
}
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(auth): mock Clerk-shaped session shim + sign-in/sign-out routes"
```

---

## Task 9 — UI primitive: Button

**Files:**
- Create: `src/components/ui/button.tsx`

- [ ] **Step 1: Create `src/components/ui/button.tsx`**

```tsx
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { forwardRef } from "react";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lavender focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base disabled:opacity-50 disabled:pointer-events-none active:translate-y-[1px]",
  {
    variants: {
      variant: {
        primary:   "bg-brand-ink text-white hover:shadow-lift hover:-translate-y-[2px]",
        secondary: "glass text-brand-ink hover:bg-surface-raised border border-surface-border-strong",
        ghost:     "text-brand-ink hover:bg-surface-sunken",
        gold:      "bg-brand-gold text-brand-ink hover:shadow-glow-gold hover:-translate-y-[2px]",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-5 text-[15px]",
        lg: "h-14 px-7 text-[17px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  }
);
Button.displayName = "Button";
```

- [ ] **Step 2: Typecheck**

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(ui): Button primitive (primary/secondary/ghost/gold, sm/md/lg)"
```

---

## Task 10 — UI primitive: Card

**Files:**
- Create: `src/components/ui/card.tsx`

- [ ] **Step 1: Create `src/components/ui/card.tsx`**

```tsx
import { forwardRef } from "react";
import { cn } from "@/lib/cn";

export const Card = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "glass" }
>(({ className, variant = "default", ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-3xl border",
      variant === "default"
        ? "bg-surface-raised border-surface-border shadow-card"
        : "glass border-white/40",
      className,
    )}
    {...props}
  />
));
Card.displayName = "Card";

export const CardHeader = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-6 pb-2", className)} {...p} />
);
export const CardBody = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-6", className)} {...p} />
);
export const CardFooter = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-6 pt-0", className)} {...p} />
);
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): Card primitive (default + glass variant)"
```

---

## Task 11 — UI primitives: Input, Badge, Avatar

**Files:**
- Create: `src/components/ui/input.tsx`, `src/components/ui/badge.tsx`, `src/components/ui/avatar.tsx`

- [ ] **Step 1: Create `src/components/ui/input.tsx`**

```tsx
import { forwardRef } from "react";
import { cn } from "@/lib/cn";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl bg-surface-sunken border border-transparent px-4 text-[15px] text-brand-ink placeholder:text-ink-soft/60",
        "focus:outline-none focus:border-brand-lavender focus:ring-4 focus:ring-brand-lavender/20 transition",
        className,
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Label = ({ className, ...p }: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label className={cn("text-sm font-medium text-brand-ink-soft mb-1.5 block", className)} {...p} />
);
```

- [ ] **Step 2: Create `src/components/ui/badge.tsx`**

```tsx
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badge = cva("inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase", {
  variants: {
    variant: {
      blue:    "bg-brand-blue/30 text-brand-ink",
      lavender:"bg-brand-lavender/20 text-brand-lavender-ink",
      gold:    "bg-brand-gold/25 text-brand-gold-ink",
      success: "bg-status-success/20 text-status-success",
      danger:  "bg-status-danger/20 text-status-danger",
      outline: "border border-surface-border-strong text-brand-ink-soft",
    },
  },
  defaultVariants: { variant: "blue" },
});

export function Badge({
  className, variant, ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ variant }), className)} {...props} />;
}
```

- [ ] **Step 3: Create `src/components/ui/avatar.tsx`**

```tsx
import Image from "next/image";
import { cn } from "@/lib/cn";

function initials(name: string) {
  return name.split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase();
}

export function Avatar({
  src, name, size = 40, className,
}: { src?: string | null; name: string; size?: number; className?: string }) {
  const dim = `${size}px`;
  return src ? (
    <Image
      src={src} alt={name}
      width={size} height={size}
      className={cn("rounded-full object-cover", className)}
      style={{ width: dim, height: dim }}
    />
  ) : (
    <div
      className={cn(
        "rounded-full grid place-items-center text-white font-medium",
        "bg-gradient-to-br from-brand-lavender to-brand-gold",
        className,
      )}
      style={{ width: dim, height: dim, fontSize: size / 2.6 }}
    >
      {initials(name)}
    </div>
  );
}
```

- [ ] **Step 4: Allow Unsplash & pravatar in `next.config.ts`**

Open `next.config.ts` and replace its contents with:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.pravatar.cc" },
    ],
  },
};
export default nextConfig;
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(ui): Input, Badge, Avatar primitives + image hosts"
```

---

## Task 12 — UI primitives: Dialog, Sheet, Tabs, Accordion

**Files:**
- Create: `src/components/ui/dialog.tsx`, `src/components/ui/sheet.tsx`, `src/components/ui/tabs.tsx`, `src/components/ui/accordion.tsx`

- [ ] **Step 1: Create `src/components/ui/dialog.tsx`**

```tsx
"use client";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({ className, children, ...props }: D.DialogContentProps) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 bg-brand-ink/30 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
      <D.Content
        {...props}
        className={cn(
          "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
          "w-[min(560px,calc(100vw-2rem))] glass rounded-4xl p-8 shadow-lift",
          "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95",
          className,
        )}
      >
        {children}
        <D.Close className="absolute top-5 right-5 h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition">
          <X className="h-4 w-4" strokeWidth={1.5} />
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}

export function DialogTitle({ className, ...p }: D.DialogTitleProps) {
  return <D.Title className={cn("font-display text-display-card text-brand-ink mb-2", className)} {...p} />;
}
export function DialogDescription({ className, ...p }: D.DialogDescriptionProps) {
  return <D.Description className={cn("text-brand-ink-soft text-sm mb-6", className)} {...p} />;
}
```

- [ ] **Step 2: Create `src/components/ui/sheet.tsx`**

```tsx
"use client";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export const Sheet = D.Root;
export const SheetTrigger = D.Trigger;
export const SheetClose = D.Close;

export function SheetContent({
  side = "right", className, children, ...props
}: D.DialogContentProps & { side?: "right" | "bottom" }) {
  const pos = side === "right"
    ? "right-0 top-0 h-full w-[min(420px,100vw)] data-[state=open]:slide-in-from-right"
    : "bottom-0 left-0 right-0 max-h-[80vh] rounded-t-4xl data-[state=open]:slide-in-from-bottom";
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 bg-brand-ink/30 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
      <D.Content
        {...props}
        className={cn("fixed z-50 glass shadow-lift p-6 data-[state=open]:animate-in", pos, className)}
      >
        {children}
        <D.Close className="absolute top-5 right-5 h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition">
          <X className="h-4 w-4" strokeWidth={1.5} />
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}
```

- [ ] **Step 3: Create `src/components/ui/tabs.tsx`**

```tsx
"use client";
import * as T from "@radix-ui/react-tabs";
import { cn } from "@/lib/cn";

export const Tabs = T.Root;
export function TabsList({ className, ...p }: T.TabsListProps) {
  return <T.List className={cn("inline-flex items-center gap-1 p-1 rounded-full bg-surface-sunken", className)} {...p} />;
}
export function TabsTrigger({ className, ...p }: T.TabsTriggerProps) {
  return (
    <T.Trigger
      className={cn(
        "px-4 py-2 rounded-full text-sm font-medium text-brand-ink-soft transition",
        "data-[state=active]:bg-surface-raised data-[state=active]:text-brand-ink data-[state=active]:shadow-soft",
        className,
      )}
      {...p}
    />
  );
}
export const TabsContent = T.Content;
```

- [ ] **Step 4: Create `src/components/ui/accordion.tsx`**

```tsx
"use client";
import * as A from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export const Accordion = A.Root;
export const AccordionItem = ({ className, ...p }: A.AccordionItemProps) => (
  <A.Item className={cn("border-b border-surface-border last:border-0", className)} {...p} />
);
export function AccordionTrigger({ className, children, ...p }: A.AccordionTriggerProps) {
  return (
    <A.Header className="flex">
      <A.Trigger
        {...p}
        className={cn(
          "flex flex-1 items-center justify-between py-5 text-left font-medium text-brand-ink",
          "[&[data-state=open]>svg]:rotate-180", className,
        )}
      >
        {children}
        <ChevronDown className="h-4 w-4 transition-transform" strokeWidth={1.5} />
      </A.Trigger>
    </A.Header>
  );
}
export function AccordionContent({ className, ...p }: A.AccordionContentProps) {
  return (
    <A.Content
      className={cn("overflow-hidden text-[15px] text-brand-ink-soft data-[state=open]:animate-in data-[state=open]:fade-in", className)}
      {...p}
    />
  );
}
```

- [ ] **Step 5: Typecheck and commit**

```bash
npm run typecheck
```

Expected: PASS.

```bash
git add -A
git commit -m "feat(ui): Dialog, Sheet, Tabs, Accordion primitives"
```

---

## Task 13 — Logo + decorative Orbs

**Files:**
- Create: `src/components/shared/logo.tsx`, `src/components/shared/orbs.tsx`
- Modify: `public/golden-hands-mark.svg`

- [ ] **Step 1: Create the inline SVG fallback at `public/golden-hands-mark.svg`**

(Used until the user drops their PNG at `public/golden-hands-logo.png`. The Logo component prefers the PNG when present but falls back to this mark.)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="32" cy="32" r="30"/>
  <path d="M18 30c0-4 3-7 7-7 3 0 5 2 7 4 2-2 4-4 7-4 4 0 7 3 7 7 0 6-8 12-14 16-6-4-14-10-14-16z"/>
</svg>
```

- [ ] **Step 2: Create `src/components/shared/logo.tsx`**

```tsx
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/cn";

export function Logo({ className, withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2 group", className)}>
      <LogoMark className="h-8 w-8 text-brand-gold-ink" />
      {withWordmark && (
        <span className="font-display text-[22px] leading-none text-brand-ink">Golden Hands</span>
      )}
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/golden-hands-mark.svg"
      alt="Golden Hands"
      width={32} height={32}
      className={cn("text-current", className)}
      priority
    />
  );
}
```

(When the user drops their real PNG at `public/golden-hands-logo.png`, replace the `<Image src="/golden-hands-mark.svg" />` with `<Image src="/golden-hands-logo.png" />`.)

- [ ] **Step 3: Create `src/components/shared/orbs.tsx`**

```tsx
"use client";
import { cn } from "@/lib/cn";

export function Orbs({ className, intensity = "soft" }: { className?: string; intensity?: "soft" | "strong" }) {
  const opacity = intensity === "strong" ? "opacity-70" : "opacity-40";
  return (
    <div className={cn("absolute inset-0 overflow-hidden pointer-events-none", className)}>
      <div className={cn("absolute -top-20 -right-20 h-[420px] w-[420px] rounded-full blur-3xl animate-orb-float", opacity)} style={{ background: "var(--brand-blue)" }} />
      <div className={cn("absolute top-1/3 -left-32 h-[360px] w-[360px] rounded-full blur-3xl animate-orb-float", opacity)} style={{ background: "var(--brand-lavender)", animationDelay: "-3s" }} />
      <div className={cn("absolute bottom-0 right-1/4 h-[280px] w-[280px] rounded-full blur-3xl animate-orb-float", opacity)} style={{ background: "var(--brand-gold)", animationDelay: "-6s" }} />
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(shared): Logo, LogoMark, decorative Orbs"
```

---

## Task 14 — Marketing layout (nav + footer)

**Files:**
- Create: `src/components/marketing/marketing-nav.tsx`, `src/components/marketing/marketing-footer.tsx`, `src/app/(marketing)/layout.tsx`

- [ ] **Step 1: Create `src/components/marketing/marketing-nav.tsx`**

```tsx
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const links = [
  { href: "/for-employees",  label: "For employees" },
  { href: "/for-companies",  label: "For companies" },
  { href: "/pricing",        label: "Pricing" },
];

export function MarketingNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll(); window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      className={cn(
        "fixed top-0 left-0 right-0 z-40 transition-all",
        scrolled ? "py-3" : "py-5",
      )}
    >
      <div className={cn(
        "mx-auto max-w-6xl px-4 sm:px-6 flex items-center justify-between transition-all rounded-full",
        scrolled && "glass shadow-soft px-4",
      )}>
        <Logo />
        <nav className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="px-4 py-2 text-sm text-brand-ink-soft hover:text-brand-ink transition">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/sign-up">Book a demo</Link>
          </Button>
        </div>
      </div>
    </motion.header>
  );
}
```

- [ ] **Step 2: Create `src/components/marketing/marketing-footer.tsx`**

```tsx
import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export function MarketingFooter() {
  return (
    <footer className="mt-32 border-t border-surface-border">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="text-sm text-brand-ink-soft max-w-xs">Professional massage services delivered directly to you.</p>
          <p className="text-xs text-brand-ink-soft/70">© 2026 Golden Hands. Made in Casablanca.</p>
        </div>
        <FooterCol title="Product" links={[["/for-employees","For employees"],["/for-companies","For companies"],["/pricing","Pricing"]]} />
        <FooterCol title="Company" links={[["#","About"],["#","Careers"],["#","Press"]]} />
        <FooterCol title="Resources" links={[["#","Help center"],["#","Privacy"],["#","Terms"]]} />
      </div>
      <div className="border-t border-surface-border">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex items-center justify-between text-xs text-brand-ink-soft/70">
          <span>180 MAD for 30 min · 300 MAD for 60 min</span>
          <span>EN / FR</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="text-eyebrow text-brand-ink-soft mb-4">{title}</p>
      <ul className="space-y-2">
        {links.map(([h, l]) => (
          <li key={l}>
            <Link href={h} className="text-sm text-brand-ink-soft hover:text-brand-ink transition">{l}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

- [ ] **Step 3: Create `src/app/(marketing)/layout.tsx`**

```tsx
import { MarketingNav } from "@/components/marketing/marketing-nav";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MarketingNav />
      <main className="pt-24">{children}</main>
      <MarketingFooter />
    </>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(marketing): nav (scroll-glass) + footer + (marketing) layout"
```

---

## Task 15 — Landing hero with dashboard peek

**Files:**
- Create: `src/components/marketing/hero.tsx`, `src/components/marketing/dashboard-peek.tsx`

- [ ] **Step 1: Create `src/components/marketing/dashboard-peek.tsx`**

```tsx
"use client";
import { motion } from "framer-motion";
import { Sparkles, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function DashboardPeek() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: -5 }}
      animate={{ opacity: 1, y: 0, rotate: -3 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      className="relative w-full max-w-[420px]"
    >
      <Card className="p-5 shadow-lift bg-surface-raised">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Your team this week</p>
            <p className="font-display text-2xl text-brand-ink mt-1">42 sessions</p>
          </div>
          <Badge variant="success" className="gap-1"><TrendingUp className="h-3 w-3" /> +18%</Badge>
        </div>
        <div className="h-24 rounded-2xl bg-gradient-to-tr from-brand-lavender/15 via-brand-blue/20 to-brand-gold/10 mb-4 relative overflow-hidden">
          <svg viewBox="0 0 200 80" className="absolute inset-0 w-full h-full">
            <path d="M0,60 Q30,40 60,45 T120,30 T200,20" stroke="var(--brand-lavender)" strokeWidth="2" fill="none" />
            <path d="M0,60 Q30,40 60,45 T120,30 T200,20 L200,80 L0,80 Z" fill="url(#g)" opacity="0.3" />
            <defs>
              <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--brand-lavender)" />
                <stop offset="100%" stopColor="var(--brand-lavender)" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand-gold/15 border border-brand-gold/30">
          <div className="h-9 w-9 rounded-full bg-brand-gold/40 grid place-items-center">
            <Sparkles className="h-4 w-4 text-brand-gold-ink" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-brand-ink">Stress is down 18%</p>
            <p className="text-xs text-brand-ink-soft">Across Engineering this week</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
```

- [ ] **Step 2: Create `src/components/marketing/hero.tsx`**

```tsx
"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Orbs } from "@/components/shared/orbs";
import { DashboardPeek } from "./dashboard-peek";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Orbs intensity="strong" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-28 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-block text-eyebrow text-brand-lavender-ink mb-6">Wellness, reimagined</span>
          <h1 className="font-display text-display-hero text-brand-ink">
            Care your team<br />can feel.
          </h1>
          <p className="mt-6 text-lg text-brand-ink-soft max-w-md">
            Professional massage services delivered directly to you. Reduce burnout, boost retention, give your team something they actually feel.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/sign-up">Start free trial <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/pricing">See pricing</Link>
            </Button>
          </div>
          <p className="mt-6 text-sm text-brand-ink-soft/80">
            <span className="font-semibold text-brand-ink">180 MAD</span> for 30 min · <span className="font-semibold text-brand-ink">300 MAD</span> for 60 min
          </p>
        </motion.div>
        <div className="flex justify-center lg:justify-end">
          <DashboardPeek />
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(marketing): hero with animated dashboard peek and orbs"
```

---

## Task 16 — Landing sections: trusted-by, for-employees, for-companies, how-it-works

**Files:**
- Create: `src/components/marketing/trusted-by.tsx`, `src/components/marketing/for-employees-section.tsx`, `src/components/marketing/for-companies-section.tsx`, `src/components/marketing/how-it-works.tsx`

- [ ] **Step 1: Create `src/components/marketing/trusted-by.tsx`**

```tsx
export function TrustedBy() {
  const logos = ["Atlas Labs", "Nadir Tech", "Sahara Studios", "Maghreb Bank", "Casablanca Ventures", "Phaena"];
  return (
    <section className="border-y border-surface-border bg-surface-raised/40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <p className="text-center text-eyebrow text-brand-ink-soft mb-6">Trusted by modern teams</p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {logos.map(l => (
            <span key={l} className="font-display text-xl text-brand-ink-soft/60">{l}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/marketing/for-employees-section.tsx`**

```tsx
import { Calendar, Heart, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  { icon: Calendar,  title: "Book in 30 seconds",       body: "Pick a duration, pick a time. We handle the rest. The therapist comes to you, at work." },
  { icon: Heart,     title: "Track how you feel",      body: "Mood check-ins and a stress meter help you notice patterns before burnout sets in." },
  { icon: Sparkles,  title: "Your wellness assistant", body: "Personalized suggestions based on your stress trends. Small habits, real difference." },
];

export function ForEmployeesSection() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center mb-14 max-w-2xl mx-auto">
          <span className="text-eyebrow text-brand-lavender-ink">For employees</span>
          <h2 className="font-display text-display-section text-brand-ink mt-3">Relax at work.</h2>
          <p className="mt-4 text-brand-ink-soft text-lg">Professional Office Massage, no setup, no awkwardness — just real recovery between meetings.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map(f => (
            <Card key={f.title} className="p-8">
              <div className="h-12 w-12 rounded-2xl bg-brand-lavender/15 grid place-items-center mb-5">
                <f.icon className="h-5 w-5 text-brand-lavender-ink" strokeWidth={1.5} />
              </div>
              <h3 className="font-display text-display-card text-brand-ink">{f.title}</h3>
              <p className="mt-2 text-brand-ink-soft">{f.body}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Create `src/components/marketing/for-companies-section.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ForCompaniesSection() {
  return (
    <section className="py-24 bg-surface-sunken/40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <span className="text-eyebrow text-brand-gold-ink">For companies</span>
          <h2 className="font-display text-display-section text-brand-ink mt-3">See burnout before it hits.</h2>
          <p className="mt-4 text-brand-ink-soft text-lg">A wellness dashboard built for HR. Anonymous trends, team-level engagement, monthly reports — no guesswork.</p>
          <ul className="mt-8 space-y-3">
            {["Anonymous stress and mood analytics", "Department-level engagement", "Monthly wellness reports", "Predictable per-team pricing in MAD"].map(s => (
              <li key={s} className="flex items-start gap-3 text-brand-ink-soft">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-lavender shrink-0" />{s}
              </li>
            ))}
          </ul>
        </div>
        <Card className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-eyebrow text-brand-ink-soft">Avg. stress level</p>
              <p className="font-display text-5xl text-brand-ink mt-1">2.4<span className="text-2xl text-brand-ink-soft">/5</span></p>
            </div>
            <Badge variant="success">↓ 0.6 this month</Badge>
          </div>
          <div className="h-44 rounded-2xl bg-gradient-to-tr from-brand-lavender/15 via-brand-blue/20 to-brand-gold/10 relative overflow-hidden">
            <svg viewBox="0 0 300 120" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
              <path d="M0,80 Q40,60 80,65 T160,55 T240,40 T300,30" stroke="var(--brand-lavender)" strokeWidth="2.5" fill="none" />
              {[0,1,2,3,4,5,6].map(i => (
                <circle key={i} cx={i * 50} cy={80 - i * 7 + (i%2===0?5:0)} r="3" fill="var(--brand-lavender)" />
              ))}
            </svg>
          </div>
        </Card>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Create `src/components/marketing/how-it-works.tsx`**

```tsx
import { UserPlus, Users, Calendar, BarChart3 } from "lucide-react";

const steps = [
  { icon: UserPlus, title: "Sign up",         body: "Create your company workspace in two minutes." },
  { icon: Users,    title: "Invite your team", body: "Add employees. They get personal accounts immediately." },
  { icon: Calendar, title: "Employees book",   body: "Office massage, four quick steps — duration, day, time, confirm." },
  { icon: BarChart3,title: "Track engagement", body: "Wellness analytics show stress trends and engagement, anonymized." },
];

export function HowItWorks() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <span className="text-eyebrow text-brand-lavender-ink">How it works</span>
          <h2 className="font-display text-display-section text-brand-ink mt-3">Four steps. That's it.</h2>
        </div>
        <ol className="grid md:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="relative">
              <div className="h-14 w-14 rounded-3xl bg-brand-blue/20 grid place-items-center mb-5 relative">
                <s.icon className="h-5 w-5 text-brand-lavender-ink" strokeWidth={1.5} />
                <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-brand-gold text-brand-ink text-xs font-bold grid place-items-center">{i + 1}</span>
              </div>
              <h3 className="font-semibold text-brand-ink mb-1">{s.title}</h3>
              <p className="text-sm text-brand-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(marketing): trusted-by, for-employees, for-companies, how-it-works sections"
```

---

## Task 17 — Pricing cards (shared component) + comparison table

**Files:**
- Create: `src/components/marketing/pricing-cards.tsx`, `src/components/marketing/pricing-comparison-table.tsx`

- [ ] **Step 1: Create `src/components/marketing/pricing-cards.tsx`**

```tsx
import Link from "next/link";
import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { formatMad } from "@/lib/format";
import { cn } from "@/lib/cn";

export async function PricingCards() {
  const plans = await prisma.plan.findMany({ orderBy: { id: "asc" } });
  // Combine per-session 30 + 60 into one "pay-as-you-go" card; team highlighted; enterprise custom.
  const session30 = plans.find(p => p.slug === "per-session-30")!;
  const session60 = plans.find(p => p.slug === "per-session-60")!;
  const team       = plans.find(p => p.slug === "team")!;
  const enterprise = plans.find(p => p.slug === "enterprise")!;

  return (
    <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
      <PriceCard
        name="Pay per session"
        priceLabel="180 / 300 MAD"
        sublabel={`${formatMad(session30.priceMad ?? 0)} for 30 min · ${formatMad(session60.priceMad ?? 0)} for 60 min`}
        features={["Professional Office Massage", "Therapist comes to you", "No commitment, no minimum"]}
        ctaLabel="Get started"
        ctaHref="/sign-up"
      />
      <PriceCard
        highlighted
        name="Team Plan"
        priceLabel={formatMad(team.priceMad ?? 0)}
        sublabel="per month, up to 25 employees"
        features={team.features.split("\n")}
        ctaLabel="Start free trial"
        ctaHref="/sign-up"
      />
      <PriceCard
        name="Enterprise"
        priceLabel="Custom"
        sublabel="Unlimited employees · SSO · SLA"
        features={enterprise.features.split("\n")}
        ctaLabel="Talk to sales"
        ctaHref="/for-companies"
      />
    </div>
  );
}

function PriceCard({
  name, priceLabel, sublabel, features, ctaLabel, ctaHref, highlighted = false,
}: {
  name: string; priceLabel: string; sublabel: string;
  features: string[]; ctaLabel: string; ctaHref: string; highlighted?: boolean;
}) {
  return (
    <Card className={cn(
      "p-8 flex flex-col relative",
      highlighted && "ring-2 ring-brand-gold shadow-glow-gold",
    )}>
      {highlighted && (
        <Badge variant="gold" className="absolute -top-3 left-1/2 -translate-x-1/2">Most popular</Badge>
      )}
      <h3 className="font-semibold text-brand-ink">{name}</h3>
      <div className="mt-4 mb-2">
        <span className="font-display text-display-card text-brand-ink">{priceLabel}</span>
      </div>
      <p className="text-sm text-brand-ink-soft mb-6">{sublabel}</p>
      <ul className="space-y-2 mb-8 text-sm">
        {features.map(f => (
          <li key={f} className="flex items-start gap-2 text-brand-ink-soft">
            <Check className="h-4 w-4 text-status-success mt-0.5 shrink-0" strokeWidth={1.5} /> {f}
          </li>
        ))}
      </ul>
      <Button asChild variant={highlighted ? "gold" : "secondary"} className="mt-auto w-full">
        <Link href={ctaHref}>{ctaLabel}</Link>
      </Button>
    </Card>
  );
}
```

- [ ] **Step 2: Create `src/components/marketing/pricing-comparison-table.tsx`**

```tsx
const rows: { label: string; values: [string, string, string] }[] = [
  { label: "30-minute sessions",      values: ["180 MAD each",    "Included",       "Included"] },
  { label: "60-minute sessions",      values: ["300 MAD each",    "Included",       "Included"] },
  { label: "Monthly session credit",  values: ["—",                "20 sessions",   "Custom"] },
  { label: "Employees",               values: ["Per session",     "Up to 25",       "Unlimited"] },
  { label: "Wellness analytics",      values: ["—",                "✓",             "✓ Advanced"] },
  { label: "Burnout monitoring",      values: ["—",                "✓",             "✓"] },
  { label: "Monthly reports",         values: ["—",                "✓",             "✓ Custom"] },
  { label: "Support",                 values: ["Email",            "Email + chat",  "Dedicated CSM"] },
  { label: "SSO + advanced security", values: ["—",                "—",             "✓"] },
];

export function PricingComparisonTable() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <h2 className="font-display text-3xl text-brand-ink mb-8 text-center">What's included</h2>
        <div className="overflow-x-auto rounded-3xl border border-surface-border bg-surface-raised">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-eyebrow text-brand-ink-soft">
                <th className="p-5">Feature</th>
                <th className="p-5">Pay per session</th>
                <th className="p-5 bg-brand-gold/10 text-brand-gold-ink">Team</th>
                <th className="p-5">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.label} className="border-t border-surface-border">
                  <td className="p-5 font-medium text-brand-ink">{r.label}</td>
                  <td className="p-5 text-brand-ink-soft">{r.values[0]}</td>
                  <td className="p-5 text-brand-ink bg-brand-gold/5">{r.values[1]}</td>
                  <td className="p-5 text-brand-ink-soft">{r.values[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(marketing): pricing cards + comparison table"
```

---

## Task 18 — Testimonials, FAQ, CTA band

**Files:**
- Create: `src/components/marketing/testimonials.tsx`, `src/components/marketing/faq.tsx`, `src/components/marketing/cta-band.tsx`

- [ ] **Step 1: Create `src/components/marketing/testimonials.tsx`**

```tsx
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";

const quotes = [
  { name: "Imane B.",   role: "Engineering Lead, Atlas Labs",      quote: "We went from talking about burnout to doing something about it. The team feels heard." },
  { name: "Othmane T.", role: "Head of People, Nadir Tech",        quote: "30 minutes between meetings — that's the entire pitch. It works because it's that simple." },
  { name: "Lina B.",    role: "Product Designer, Sahara Studios",  quote: "Honestly didn't expect it to be this good. The therapists are great. I sleep better on session days." },
];

export function Testimonials() {
  return (
    <section className="py-24 bg-surface-sunken/30">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center mb-14">
          <span className="text-eyebrow text-brand-lavender-ink">Testimonials</span>
          <h2 className="font-display text-display-section text-brand-ink mt-3">Loved by modern teams.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {quotes.map(q => (
            <Card key={q.name} className="p-8">
              <p className="text-brand-ink text-lg leading-relaxed">"{q.quote}"</p>
              <div className="mt-6 flex items-center gap-3">
                <Avatar name={q.name} size={40} />
                <div>
                  <p className="text-sm font-semibold text-brand-ink">{q.name}</p>
                  <p className="text-xs text-brand-ink-soft">{q.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/marketing/faq.tsx`**

```tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";

const faqs = [
  { q: "Where does the massage happen?",                a: "At your office. A professional therapist comes to your workspace, brings everything needed, and sets up in any quiet room." },
  { q: "How long is a session?",                         a: "Two options: 30 minutes (180 MAD) or 60 minutes (300 MAD). That's the whole menu." },
  { q: "Do I need a private room?",                      a: "A small quiet room works. No table, no equipment from your side — the therapist brings everything." },
  { q: "How does pricing work for companies?",           a: "Team Plan is 6,500 MAD/month covering 20 sessions across your team, with analytics. Larger teams use Enterprise." },
  { q: "Can employees see each other's data?",           a: "No. Mood and stress data is private to each employee. Company analytics are aggregated and anonymized." },
  { q: "What if I need to cancel?",                      a: "Cancel up to 4 hours before your session at no charge. After that, the session is counted." },
  { q: "Do you offer this outside of Casablanca?",       a: "Casablanca, Rabat, and Marrakech currently. More cities rolling out across Morocco." },
  { q: "Is there a free trial?",                         a: "Yes. Team Plan starts with a two-week free trial — no card required." },
];

export function FAQ() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center mb-14">
          <span className="text-eyebrow text-brand-lavender-ink">FAQ</span>
          <h2 className="font-display text-display-section text-brand-ink mt-3">Questions, answered.</h2>
        </div>
        <Accordion type="single" collapsible>
          {faqs.map((f, i) => (
            <AccordionItem key={f.q} value={`q-${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent className="pb-5">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Create `src/components/marketing/cta-band.tsx`**

```tsx
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Orbs } from "@/components/shared/orbs";

export function CtaBand() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand-lavender/20 via-brand-blue/20 to-brand-gold/15 p-10 sm:p-16 text-center">
          <Orbs intensity="soft" />
          <div className="relative">
            <h2 className="font-display text-display-section text-brand-ink">Free your mind, at work.</h2>
            <p className="mt-4 text-brand-ink-soft text-lg max-w-xl mx-auto">Try Golden Hands free for two weeks. Your team will thank you.</p>
            <div className="mt-8 flex justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/sign-up">Book a demo <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/pricing">See pricing</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(marketing): testimonials, FAQ accordion, CTA band"
```

---

## Task 19 — Assemble the landing page

**Files:**
- Create: `src/app/(marketing)/page.tsx`

- [ ] **Step 1: Create `src/app/(marketing)/page.tsx`**

```tsx
import { Hero } from "@/components/marketing/hero";
import { TrustedBy } from "@/components/marketing/trusted-by";
import { ForEmployeesSection } from "@/components/marketing/for-employees-section";
import { ForCompaniesSection } from "@/components/marketing/for-companies-section";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { Testimonials } from "@/components/marketing/testimonials";
import { FAQ } from "@/components/marketing/faq";
import { CtaBand } from "@/components/marketing/cta-band";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <TrustedBy />
      <ForEmployeesSection />
      <ForCompaniesSection />
      <HowItWorks />
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <span className="text-eyebrow text-brand-gold-ink">Pricing</span>
            <h2 className="font-display text-display-section text-brand-ink mt-3">Simple, transparent pricing.</h2>
            <p className="mt-4 text-brand-ink-soft text-lg">180 MAD for 30 min · 300 MAD for 60 min. Team plans from 6,500 MAD/month.</p>
          </div>
          <PricingCards />
        </div>
      </section>
      <Testimonials />
      <FAQ />
      <CtaBand />
    </>
  );
}
```

- [ ] **Step 2: Run dev server and verify**

```bash
npm run dev
```

Use the preview tools:
- `preview_start` (if not already running)
- `preview_snapshot` to confirm hero, all sections, footer present
- `preview_console_logs` to check for runtime errors
- `preview_screenshot` for visual proof

Expected: full landing page renders, no console errors, scrolling reveals all 9 visible sections + footer.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(marketing): assemble landing page"
```

---

## Task 20 — Pricing page

**Files:**
- Create: `src/app/(marketing)/pricing/page.tsx`

- [ ] **Step 1: Create `src/app/(marketing)/pricing/page.tsx`**

```tsx
import { PricingCards } from "@/components/marketing/pricing-cards";
import { PricingComparisonTable } from "@/components/marketing/pricing-comparison-table";
import { FAQ } from "@/components/marketing/faq";
import { CtaBand } from "@/components/marketing/cta-band";
import { Orbs } from "@/components/shared/orbs";

export const metadata = { title: "Pricing — Golden Hands Wellness" };

export default function PricingPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Orbs intensity="soft" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-8 pb-16 text-center">
          <span className="text-eyebrow text-brand-lavender-ink">Pricing</span>
          <h1 className="font-display text-display-hero text-brand-ink mt-3">Simple, transparent pricing.</h1>
          <p className="mt-6 text-brand-ink-soft text-lg">180 MAD for 30 min · 300 MAD for 60 min. Team plans from 6,500 MAD/month.</p>
        </div>
      </section>
      <section className="py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <PricingCards />
        </div>
      </section>
      <PricingComparisonTable />
      <FAQ />
      <CtaBand />
    </>
  );
}
```

- [ ] **Step 2: Verify and commit**

Use `preview_snapshot` on `/pricing` — confirm hero, 3 cards (Team highlighted with gold ring + "Most popular" badge), comparison table, FAQ, CTA band.

```bash
git add -A
git commit -m "feat(marketing): pricing page"
```

---

## Task 21 — For-companies page

**Files:**
- Create: `src/app/(marketing)/for-companies/page.tsx`

- [ ] **Step 1: Create `src/app/(marketing)/for-companies/page.tsx`**

```tsx
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { CtaBand } from "@/components/marketing/cta-band";
import { Orbs } from "@/components/shared/orbs";
import { TrendingDown, Users, Heart } from "lucide-react";

export const metadata = { title: "For companies — Golden Hands Wellness" };

const stats = [
  { icon: TrendingDown, num: "23%", label: "Lower turnover among teams using workplace wellness programs" },
  { icon: Users,        num: "3.8x", label: "More likely to recommend their workplace as a great place to work" },
  { icon: Heart,        num: "41%",  label: "Reduction in self-reported stress after eight weeks of regular sessions" },
];

export default function ForCompaniesPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Orbs intensity="soft" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-8 pb-12 text-center">
          <span className="text-eyebrow text-brand-gold-ink">For companies</span>
          <h1 className="font-display text-display-hero text-brand-ink mt-3">Reduce burnout. Boost retention.</h1>
          <p className="mt-6 text-brand-ink-soft text-lg">Professional massage services delivered directly to you. Built for HR teams who care about engagement and wellbeing.</p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-3 gap-6">
          {stats.map(s => (
            <Card key={s.label} className="p-8">
              <s.icon className="h-6 w-6 text-brand-lavender-ink mb-4" strokeWidth={1.5} />
              <p className="font-display text-5xl text-brand-ink">{s.num}</p>
              <p className="mt-3 text-brand-ink-soft text-sm leading-relaxed">{s.label}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-24 bg-surface-sunken/30">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="font-display text-display-section text-brand-ink">Talk to sales</h2>
            <p className="mt-4 text-brand-ink-soft">Tell us about your team and we'll get back within one business day.</p>
          </div>
          <Card className="p-8">
            <form className="grid gap-5">
              <div>
                <Label htmlFor="name">Your name</Label>
                <Input id="name" placeholder="Karim Tazi" />
              </div>
              <div>
                <Label htmlFor="email">Work email</Label>
                <Input id="email" type="email" placeholder="karim@yourcompany.co" />
              </div>
              <div>
                <Label htmlFor="company">Company</Label>
                <Input id="company" placeholder="Atlas Labs" />
              </div>
              <div>
                <Label htmlFor="size">Team size</Label>
                <Input id="size" placeholder="25 employees" />
              </div>
              <Button type="button" className="w-full">Request a demo</Button>
            </form>
          </Card>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <Badge variant="gold">Plans</Badge>
            <h2 className="font-display text-display-section text-brand-ink mt-3">Pricing built for teams.</h2>
          </div>
          <PricingCards />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
```

- [ ] **Step 2: Verify and commit**

Use `preview_snapshot` on `/for-companies` — confirm hero, 3 stat cards, contact form, pricing cards, CTA band.

```bash
git add -A
git commit -m "feat(marketing): for-companies page"
```

---

## Task 22 — For-employees page

**Files:**
- Create: `src/app/(marketing)/for-employees/page.tsx`

- [ ] **Step 1: Create `src/app/(marketing)/for-employees/page.tsx`**

```tsx
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/marketing/cta-band";
import { Orbs } from "@/components/shared/orbs";
import { Clock, Calendar, Sparkles, Heart } from "lucide-react";

export const metadata = { title: "For employees — Golden Hands Wellness" };

const benefits = [
  { icon: Clock,    title: "30-minute reset",    body: "Slip in a session between meetings. The therapist comes to your office." },
  { icon: Calendar, title: "Book in seconds",    body: "Four taps. Pick a duration, pick a time, confirm. That's the whole flow." },
  { icon: Sparkles, title: "Personal assistant", body: "Get suggestions tuned to your stress trends. Small habits, real results." },
  { icon: Heart,    title: "Track how you feel", body: "Quick daily mood check-ins build a clear picture over time. Your data, private." },
];

export default function ForEmployeesPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Orbs intensity="strong" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-8 pb-16 text-center">
          <span className="text-eyebrow text-brand-lavender-ink">For employees</span>
          <h1 className="font-display text-display-hero text-brand-ink mt-3">Relax at work.</h1>
          <p className="mt-6 text-brand-ink-soft text-lg">Professional Office Massage on demand. Built around your day, your team, your stress level.</p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-2 gap-6">
          {benefits.map(b => (
            <Card key={b.title} className="p-8 flex gap-5">
              <div className="h-12 w-12 rounded-2xl bg-brand-lavender/15 grid place-items-center shrink-0">
                <b.icon className="h-5 w-5 text-brand-lavender-ink" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-display text-2xl text-brand-ink">{b.title}</h3>
                <p className="mt-2 text-brand-ink-soft">{b.body}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-24 bg-surface-sunken/30">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <h2 className="font-display text-display-section text-brand-ink">Ask your HR about Golden Hands.</h2>
          <p className="mt-4 text-brand-ink-soft text-lg">If your company offers it, you get access automatically. If not, we'll help you make the case — send the team a link.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Button asChild>
              <Link href="/sign-up">Check if you have access</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/for-companies">Share with HR</Link>
            </Button>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
```

- [ ] **Step 2: Verify and commit**

```bash
git add -A
git commit -m "feat(marketing): for-employees page"
```

---

## Task 23 — Auth layout and sign-in page

**Files:**
- Create: `src/app/(auth)/layout.tsx`, `src/app/(auth)/sign-in/page.tsx`

- [ ] **Step 1: Create `src/app/(auth)/layout.tsx`**

```tsx
import { Logo } from "@/components/shared/logo";
import { Orbs } from "@/components/shared/orbs";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <Logo className="mb-12" />
          {children}
        </div>
      </div>
      <div className="hidden md:flex relative items-center justify-center overflow-hidden bg-gradient-to-br from-brand-lavender/30 via-brand-blue/30 to-brand-gold/20">
        <Orbs intensity="strong" />
        <div className="relative text-center px-12">
          <p className="font-display text-5xl text-brand-ink leading-tight">Free your mind.</p>
          <p className="mt-4 text-brand-ink-soft max-w-sm mx-auto">Professional massage services delivered directly to you.</p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/app/(auth)/sign-in/page.tsx`**

```tsx
"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("sara@atlaslabs.co");
  const [password, setPassword] = useState("demo");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null);
    const res = await fetch("/api/auth/sign-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Sign in failed"); setLoading(false); return; }
    router.push(data.redirect ?? "/dashboard");
  }

  return (
    <>
      <h1 className="font-display text-4xl text-brand-ink mb-2">Welcome back.</h1>
      <p className="text-brand-ink-soft mb-8">Sign in to your Golden Hands account.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="pl-11" required />
          </div>
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="pl-11" required />
          </div>
        </div>
        {error && <p className="text-sm text-status-danger">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-brand-ink-soft">
        <span className="flex-1 h-px bg-surface-border" /> or continue with <span className="flex-1 h-px bg-surface-border" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" type="button">Google</Button>
        <Button variant="secondary" type="button">Microsoft</Button>
      </div>
      <p className="mt-8 text-sm text-brand-ink-soft text-center">
        New here? <Link href="/sign-up" className="text-brand-lavender-ink hover:underline">Create an account</Link>
      </p>
      <p className="mt-6 text-xs text-brand-ink-soft/70 text-center">
        Demo: <span className="font-mono">sara@atlaslabs.co</span> or <span className="font-mono">amine@atlaslabs.co</span>, any password.
      </p>
    </>
  );
}
```

- [ ] **Step 3: Test sign-in end-to-end**

Run `npm run dev`. Use the preview tools:
- `preview_start`
- Navigate to `/sign-in`
- `preview_fill` the form (already pre-filled with demo email)
- `preview_click` Sign in
- `preview_snapshot` after redirect

Expected: redirects to `/dashboard` (which 404s for now — that's fine, the redirect itself confirms auth worked). Check `preview_network` for a successful POST to `/api/auth/sign-in` returning `{ ok: true, redirect: "/dashboard" }`.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(auth): sign-in page with working mock auth + auth layout"
```

---

## Task 24 — Sign-up page

**Files:**
- Create: `src/app/(auth)/sign-up/page.tsx`

- [ ] **Step 1: Create `src/app/(auth)/sign-up/page.tsx`**

```tsx
"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, User as UserIcon } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null);
    // In the prototype, sign-up routes to the demo seed accounts.
    // Real onboarding lives in phase 2.
    const res = await fetch("/api/auth/sign-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError("This is a demo. Try sara@atlaslabs.co or amine@atlaslabs.co.");
      setLoading(false); return;
    }
    router.push(data.redirect ?? "/dashboard");
  }

  return (
    <>
      <h1 className="font-display text-4xl text-brand-ink mb-2">Create your account.</h1>
      <p className="text-brand-ink-soft mb-8">Two weeks free. No card required.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Full name</Label>
          <div className="relative">
            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="name" value={name} onChange={e => setName(e.target.value)} className="pl-11" required />
          </div>
        </div>
        <div>
          <Label htmlFor="email">Work email</Label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="pl-11" required />
          </div>
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="pl-11" required />
          </div>
        </div>
        {error && <p className="text-sm text-status-danger">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Creating..." : "Create account"}
        </Button>
      </form>
      <p className="mt-8 text-sm text-brand-ink-soft text-center">
        Already have an account? <Link href="/sign-in" className="text-brand-lavender-ink hover:underline">Sign in</Link>
      </p>
      <p className="mt-6 text-xs text-brand-ink-soft/70 text-center">
        Demo: enter <span className="font-mono">sara@atlaslabs.co</span> (or <span className="font-mono">amine@…</span>) to use a seeded account.
      </p>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(auth): sign-up page"
```

---

## Task 25 — Add `/dashboard` placeholder so post-sign-in lands somewhere

**Files:**
- Create: `src/app/(employee)/layout.tsx`, `src/app/(employee)/dashboard/page.tsx`, `src/app/(admin)/layout.tsx`, `src/app/(admin)/admin/page.tsx`

These are minimal placeholder pages so the sign-in redirect doesn't 404. The full employee/admin shells are built in Phase 2 / Phase 4.

- [ ] **Step 1: Create `src/app/(employee)/layout.tsx`**

```tsx
import { requireUser } from "@/lib/auth";

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === "ADMIN") {
    const { redirect } = await import("next/navigation");
    redirect("/admin");
  }
  return <div className="min-h-screen">{children}</div>;
}
```

- [ ] **Step 2: Create `src/app/(employee)/dashboard/page.tsx`**

```tsx
import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { Logo } from "@/components/shared/logo";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function DashboardPlaceholder() {
  const user = await currentUser();
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
      <Logo className="mb-12" />
      <Card className="p-10 text-center">
        <p className="text-eyebrow text-brand-lavender-ink">Signed in</p>
        <h1 className="font-display text-4xl text-brand-ink mt-3">Welcome, {user?.name?.split(" ")[0]}.</h1>
        <p className="mt-4 text-brand-ink-soft">The employee dashboard ships in phase 2.</p>
        <div className="mt-8 flex gap-3 justify-center">
          <Button asChild variant="secondary"><Link href="/">Back to landing</Link></Button>
          <form action="/api/auth/sign-out" method="POST">
            <Button type="submit" variant="ghost">Sign out</Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
```

- [ ] **Step 3: Create `src/app/(admin)/layout.tsx`**

```tsx
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <div className="min-h-screen">{children}</div>;
}
```

- [ ] **Step 4: Create `src/app/(admin)/admin/page.tsx`**

```tsx
import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { Logo } from "@/components/shared/logo";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function AdminPlaceholder() {
  const user = await currentUser();
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
      <Logo className="mb-12" />
      <Card className="p-10 text-center">
        <Badge variant="gold" className="mb-4">Admin</Badge>
        <p className="text-eyebrow text-brand-lavender-ink">Signed in</p>
        <h1 className="font-display text-4xl text-brand-ink mt-3">Welcome, {user?.name?.split(" ")[0]}.</h1>
        <p className="mt-4 text-brand-ink-soft">The corporate admin dashboard ships in phase 4.</p>
        <div className="mt-8 flex gap-3 justify-center">
          <Button asChild variant="secondary"><Link href="/">Back to landing</Link></Button>
          <form action="/api/auth/sign-out" method="POST">
            <Button type="submit" variant="ghost">Sign out</Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
```

- [ ] **Step 5: Tweak sign-out route to redirect**

Replace `src/app/api/auth/sign-out/route.ts` with:

```ts
import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";

export async function POST() {
  await clearSession();
  return NextResponse.redirect(new URL("/", process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"));
}
```

- [ ] **Step 6: End-to-end verification with preview tools**

1. `preview_start` (if not already)
2. Visit `/sign-in`, fill `sara@atlaslabs.co` / `demo`, click Sign in → expect redirect to `/dashboard` placeholder showing "Welcome, Sara."
3. Sign out → redirected to `/`
4. Visit `/sign-in`, fill `amine@atlaslabs.co` / `demo` → expect redirect to `/admin` placeholder showing "Welcome, Amine." with admin badge
5. While signed in as admin, visit `/dashboard` → expect redirect to `/admin`
6. While signed in as employee, visit `/admin` → expect redirect to `/dashboard`

`preview_console_logs` should be clean of runtime errors.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(auth): dashboard/admin placeholders with role-aware redirects"
```

---

## Task 26 — README + final acceptance verification

**Files:**
- Create / modify: `README.md`

- [ ] **Step 1: Create `README.md`**

```md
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
- `npm run lint` — Next.js ESLint
- `npm run db:setup` — migrate + seed
- `npm run db:seed` — re-seed only
- `npm run db:studio` — Prisma Studio
- `npm run db:reset` — wipe + re-migrate + re-seed

## Tech

Next.js 15 · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Prisma · SQLite · shadcn/ui (custom) · Radix · Lucide · DM Serif Display · Manrope.

## Status

Phase 1 (this branch): foundation, design system, marketing site, auth UI. Phases 2–5 (employee shell, booking, admin, polish) follow.

Spec: [`docs/superpowers/specs/2026-05-28-golden-hands-wellness-design.md`](docs/superpowers/specs/2026-05-28-golden-hands-wellness-design.md)
```

- [ ] **Step 2: Phase-1 acceptance pass (preview tools)**

Run `npm run dev`. Use the preview tools to verify each:

1. `preview_start` (if needed)
2. Visit `/` — hero with dashboard peek, all 9 sections + footer render; `preview_console_logs` clean
3. Visit `/pricing` — hero, 3 cards (Team highlighted with gold ring), comparison table
4. Visit `/for-companies` — hero, 3 stat cards, contact form, pricing
5. Visit `/for-employees` — hero, 4 benefit cards, "ask HR" section
6. Visit `/sign-in` — split layout with form on left, gradient on right
7. Visit `/sign-up` — same layout, sign-up form
8. End-to-end employee flow: sign in `sara@atlaslabs.co` → dashboard placeholder → sign out
9. End-to-end admin flow: sign in `amine@atlaslabs.co` → admin placeholder → sign out
10. Theme toggle: click sun/moon in nav, confirm surfaces flip; toggle back
11. Mobile viewport (`preview_resize` 375×800): every marketing page renders without horizontal scroll; nav adapts

- [ ] **Step 3: Final test run**

```bash
npm test
npm run typecheck
npm run lint
```

Expected: all PASS.

- [ ] **Step 4: Commit and mark Phase 1 complete**

```bash
git add -A
git commit -m "docs: README + Phase 1 acceptance verification"
git tag phase-1-complete
```

---

## Self-review (checked by author of this plan)

**Spec coverage (Phase-1 sections):**

| Spec section | Task(s) covered |
|---|---|
| §1 Goal/scope (prototype-quality framing) | Task 26 README states scope |
| §2 Brand & design system | Task 2 (tokens, fonts, dark CSS), Task 5 (motion), Tasks 9–13 (primitives, logo, orbs) |
| §3 Architecture (route groups, deps, structure) | Task 1 (scaffold + deps), Task 14 (marketing layout), Task 23 (auth layout), Task 25 (employee/admin layouts) |
| §4 Data model | Task 6 (schema + client), Task 7 (seed) |
| §5 Pricing | Task 7 (Plan seed), Task 17 (pricing cards), Task 20 (pricing page) |
| §6 Mock services — auth only (rest in later phases) | Task 8 (auth shim + routes), Task 25 (role-aware redirect) |
| §7 Seed data | Task 7 (full seed with tests) |
| §8 Pages — landing, pricing, for-companies, for-employees, sign-in, sign-up + dashboard/admin placeholders | Tasks 14–25 |
| §11 Wording lock-in | Hardcoded in Tasks 15 (hero), 16 (sections), 17 (pricing), 18 (FAQ/CTA), 20–22 (pages), 23–24 (auth) |

**Out-of-phase sections (intentionally deferred):** Employee dashboard (§8 employee block beyond `/dashboard`), booking wizard, admin sub-pages, AI assistant, checkout — covered by future phases.

**Placeholder scan:** No "TBD", "TODO", "fill in details", or "similar to Task N" placeholders. Every step that touches code includes the full code.

**Type/method consistency:** `formatMad/formatDuration/formatSessionDate/formatSlotTime` (Task 3) used as imported in pricing-cards (Task 17) — matches. `setSession/clearSession/currentUser/requireUser/requireAdmin/resolveRoleFromEmail` (Task 8) used in sign-in route (Task 8) and employee/admin layouts (Task 25) — matches. `Logo/LogoMark` (Task 13) used in nav (Task 14), footer (Task 14), auth layout (Task 23), placeholders (Task 25) — matches. `Orbs` exported in Task 13 used in Task 15 (hero), Task 18 (cta-band), Task 20–22 (pages), Task 23 (auth layout) — matches. `Button/Card/Input/Label/Badge/Avatar` from Tasks 9–11 used consistently throughout.

**Forbidden vocabulary:** No occurrences of "wellness center", "spa", "Swedish", "deep tissue", "at home", "find a therapist near you", "massage type", or "choose your massage" in any task's user-facing copy.

---

## Acceptance criteria (Phase 1)

A fresh clone of this branch + `npm install` + `npm run db:setup` + `npm run dev`:

1. **Landing page** (`/`) renders hero (DM Serif Display headline + dashboard peek + orbs), trusted-by strip, for-employees triple-card, for-companies split with chart, how-it-works 4-step, pricing recap, testimonials, FAQ accordion, CTA band, footer.
2. **Pricing page** (`/pricing`) renders hero, 3 cards (Team highlighted with gold ring and "Most popular" badge), comparison table, FAQ, CTA band.
3. **For-companies page** (`/for-companies`) renders hero, 3 animated-style stat cards, contact form, pricing recap, CTA band.
4. **For-employees page** (`/for-employees`) renders hero, 4 benefit cards, "ask HR" section, CTA band.
5. **Sign-in page** (`/sign-in`) renders split layout. Submitting `sara@atlaslabs.co` (any password) redirects to `/dashboard` placeholder.
6. **Sign-up page** (`/sign-up`) renders the same layout; for the demo it routes to the seed accounts.
7. **Sign-out** clears the cookie and returns to `/`.
8. **Role redirect** — employees visiting `/admin` redirect to `/dashboard`; admins visiting `/dashboard` redirect to `/admin`.
9. **Dark mode** toggle works across all pages with no visual breakage.
10. **375px viewport** renders every page with no horizontal scroll.
11. **`npm test` passes** (format, auth, seed test suites).
12. **`npm run typecheck` passes** with zero errors.
13. **No external API keys** required — only `DATABASE_URL=file:./dev.db` in `.env.local`.

---

**End of Phase 1 plan.** Phases 2–5 will be written as their own plans after Phase 1 lands.
