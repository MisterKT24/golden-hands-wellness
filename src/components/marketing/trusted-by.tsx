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
