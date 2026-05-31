"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DatePicker } from "./date-picker";
import { SlotGrid, type Slot } from "./slot-grid";
import { apiGet } from "@/lib/api-client";

type Value = { date: Date | null; time: string | null };

export function StepWhen({
  value, onChange, onBack, onContinue,
}: {
  value: Value;
  onChange: (v: Value) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!value.date) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- set loading flag before initiating async availability fetch keyed on value.date
    setLoading(true);
    const key = value.date.toISOString().slice(0, 10);
    apiGet<{ slots: Slot[] }>(`/api/availability?date=${key}`)
      .then(data => { if (!cancelled) setSlots(data.slots); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [value.date]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-display-section text-brand-ink">When?</h1>
        <p className="mt-2 text-brand-ink-soft">Pick a day in the next two weeks, then a time slot.</p>
      </div>
      <Card className="p-6 space-y-6">
        <DatePicker
          value={value.date}
          onChange={d => onChange({ date: d, time: null })}
        />
        {value.date ? (
          <SlotGrid
            slots={slots}
            value={value.time}
            loading={loading}
            onChange={t => onChange({ date: value.date, time: t })}
          />
        ) : (
          <p className="text-sm text-brand-ink-soft text-center py-10">Choose a day to see open slots.</p>
        )}
      </Card>
      <div className="flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack} className="gap-2"><ArrowLeft className="h-4 w-4" /> Back</Button>
        <Button size="lg" onClick={onContinue} disabled={!value.date || !value.time} className="gap-2">
          Continue <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
