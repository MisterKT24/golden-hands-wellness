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
