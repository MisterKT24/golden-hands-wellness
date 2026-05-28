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
          <h2 className="font-display text-display-section text-brand-ink mt-3">Four steps. That&apos;s it.</h2>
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
