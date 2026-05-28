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
              <p className="text-brand-ink text-lg leading-relaxed">&ldquo;{q.quote}&rdquo;</p>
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
