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
        <h2 className="font-display text-3xl text-brand-ink mb-8 text-center">What&apos;s included</h2>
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
