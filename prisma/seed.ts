import { PrismaClient } from "@prisma/client";
import type { Role, BookingStatus, Mood, CompanyPlan } from "../src/lib/types";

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
  { name: "Yasmine Bennani",   bio: "Calm, intuitive bodywork. 7 years working with corporate teams.", years: 7,  languages: "FR, AR, EN", basedIn: "Casablanca", rating: 4.9, reviewCount: 48, avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop" },
  { name: "Karim El Idrissi",  bio: "Sports & deep relaxation specialist. Trained in Paris.",          years: 9,  languages: "FR, AR",     basedIn: "Rabat",      rating: 4.8, reviewCount: 62, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop" },
  { name: "Salma Tazi",        bio: "Gentle, restorative touch. Loves working in-office.",            years: 5,  languages: "AR, EN",     basedIn: "Casablanca", rating: 4.9, reviewCount: 41, avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop" },
  { name: "Hicham Ouali",      bio: "Targeted neck/shoulder relief. 10 years experience.",            years: 10, languages: "FR, AR",     basedIn: "Casablanca", rating: 4.7, reviewCount: 55, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop" },
  { name: "Nour Cherkaoui",    bio: "Soft, methodical sessions. Trained in Berlin.",                  years: 6,  languages: "FR, EN",     basedIn: "Rabat",      rating: 4.8, reviewCount: 39, avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop" },
  { name: "Omar Benjelloun",   bio: "Energetic, focused work. Helps reset between meetings.",         years: 8,  languages: "FR, AR, EN", basedIn: "Casablanca", rating: 4.6, reviewCount: 51, avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop" },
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

  for (const p of plans) await prisma.plan.create({ data: p });
  for (const s of suggestions) await prisma.assistantSuggestion.create({ data: s });

  const teamPlan: CompanyPlan = "TEAM";
  const company = await prisma.company.create({
    data: { name: COMPANY_NAME, officeAddress: OFFICE_ADDRESS, plan: teamPlan, monthlyBudgetMad: 6500 },
  });

  const adminRole: Role = "ADMIN";
  const employeeRole: Role = "EMPLOYEE";

  const admin = await prisma.user.create({
    data: {
      email: "amine@atlaslabs.co",
      name: "Amine Bouazza",
      role: adminRole,
      jobTitle: "Head of People",
      department: "Operations",
      companyId: company.id,
      avatarUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=200&h=200&fit=crop",
      stressLevel: 2,
    },
  });

  const departments = ["Engineering", "Design", "Operations"];
  const rand = rng(42);

  const employees = await Promise.all(
    employeeNames.map((name, i) =>
      prisma.user.create({
        data: {
          email: `${name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.+|\.+$/g, "")}@atlaslabs.co`,
          name,
          role: employeeRole,
          jobTitle: ["Engineer", "Designer", "Manager", "Lead", "Analyst"][i % 5],
          department: departments[i % 3],
          companyId: company.id,
          avatarUrl: `https://i.pravatar.cc/200?img=${(i % 70) + 1}`,
          stressLevel: 2 + Math.floor(rand() * 3),
        },
      })
    )
  );

  // alias Sara for the demo
  const sara = employees[0];
  await prisma.user.update({ where: { id: sara.id }, data: { email: "sara@atlaslabs.co" } });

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
      const date = new Date(today);
      date.setDate(today.getDate() + d - 30); // window -30..+29
      const wd = date.getDay();
      if (wd === 0 || wd === 6) continue;
      const slotPool = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
      const count = 4 + Math.floor(rand() * 3);
      const chosen = [...slotPool].sort(() => rand() - 0.5).slice(0, count).sort();
      await prisma.availability.create({
        data: { therapistId: t.id, date, slotsJson: JSON.stringify(chosen) },
      });
    }
  }

  // bookings — ~120 across the window
  const allUsers = [...employees, admin];
  const bookings = [];
  for (let i = 0; i < 120; i++) {
    const user = allUsers[Math.floor(rand() * allUsers.length)];
    const therapist = therapists[Math.floor(rand() * therapists.length)];
    const daysAgo = Math.floor(rand() * 60) - 5;
    const date = new Date(today);
    date.setDate(today.getDate() - daysAgo);
    const hour = [9, 10, 11, 14, 15, 16, 17][Math.floor(rand() * 7)];
    date.setHours(hour, [0, 30][Math.floor(rand() * 2)], 0, 0);
    const isLong = rand() > 0.55;
    const durationMin = isLong ? 60 : 30;
    const priceMad = isLong ? 300 : 180;
    let status: BookingStatus = "COMPLETED";
    if (daysAgo < 0) status = "CONFIRMED";
    if (rand() < 0.05 && daysAgo > 0) status = "CANCELLED";
    bookings.push(
      await prisma.booking.create({
        data: {
          userId: user.id, companyId: company.id, therapistId: therapist.id,
          durationMin, priceMad, scheduledAt: date, status,
        },
      })
    );
  }

  for (const b of bookings) {
    if (b.status !== "COMPLETED") continue;
    if (rand() < 0.25) continue;
    const rating = rand() < 0.05 ? 3 : rand() < 0.5 ? 4 : 5;
    await prisma.review.create({
      data: {
        bookingId: b.id, therapistId: b.therapistId, rating,
        comment: rating >= 4 ? "Felt great after. Will book again." : "Decent session.",
      },
    });
  }

  const moods: Mood[] = ["GREAT", "GOOD", "OK", "TIRED", "STRESSED"];
  for (const u of allUsers.slice(0, 18)) {
    const daysWithEntry = 4 + Math.floor(rand() * 5);
    for (let i = 0; i < daysWithEntry; i++) {
      const d = new Date(today); d.setDate(today.getDate() - Math.floor(rand() * 30));
      d.setHours(9 + Math.floor(rand() * 8));
      const wd = d.getDay();
      let pool: Mood[] = moods;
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

const invokedDirectly =
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith("seed.ts");
if (invokedDirectly) {
  main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
}
