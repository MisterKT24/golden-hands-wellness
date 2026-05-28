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
