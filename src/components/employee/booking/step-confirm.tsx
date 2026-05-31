"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { apiPost } from "@/lib/api-client";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

export type AssignedTherapist = { id: string; name: string; avatarUrl: string };
type Booked = { id: string };

type Props = {
  officeAddress: string;
  scheduledAt: Date;
  durationMin: 30 | 60;
  onBack: () => void;
  onBooked: (b: Booked, t: AssignedTherapist) => void;
  onTherapistResolved: (t: AssignedTherapist) => void;
};

export function StepConfirm({ officeAddress, scheduledAt, durationMin, onBack, onBooked, onTherapistResolved }: Props) {
  const [therapist, setTherapist] = useState<AssignedTherapist | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const priceMad = durationMin === 30 ? 180 : 300;

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset error state before initiating async preview fetch keyed on scheduledAt/durationMin
    setPreviewError(null);
    apiPost<{ therapist: AssignedTherapist }>("/api/bookings/preview", {
      scheduledAt: scheduledAt.toISOString(),
      durationMin,
    })
      .then(data => {
        if (cancelled) return;
        setTherapist(data.therapist);
        onTherapistResolved(data.therapist);
      })
      .catch(e => { if (!cancelled) setPreviewError(e.message ?? "Could not find an available therapist."); });
    return () => { cancelled = true; };
  }, [scheduledAt, durationMin, onTherapistResolved]);

  async function confirm() {
    setSubmitting(true); setError(null);
    try {
      const data = await apiPost<{ booking: Booked & { therapistId: string } }>("/api/bookings", {
        scheduledAt: scheduledAt.toISOString(),
        durationMin,
      });
      onBooked({ id: data.booking.id }, therapist!);
    } catch (e) {
      setError((e as Error).message ?? "Could not book. Please try again.");
    } finally { setSubmitting(false); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-display-section text-brand-ink">Confirm.</h1>
        <p className="mt-2 text-brand-ink-soft">One last look before we book.</p>
      </div>
      <Card className="p-8 space-y-5">
        <Row label="Date"     value={`${formatSessionDate(scheduledAt)} · ${formatSlotTime(scheduledAt)}`} />
        <Row label="Duration" value={`${formatDuration(durationMin)} · ${formatMad(priceMad)}`} />
        <Row label="Office"   value={officeAddress} />
        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="text-sm text-brand-ink-soft">Therapist</span>
          {therapist ? (
            <div className="flex items-center gap-3">
              <Avatar src={therapist.avatarUrl} name={therapist.name} size={36} />
              <span className="font-medium text-brand-ink">{therapist.name}</span>
            </div>
          ) : previewError ? (
            <span className="text-sm text-status-danger">{previewError}</span>
          ) : (
            <span className="text-sm text-brand-ink-soft">Finding the best fit…</span>
          )}
        </div>
      </Card>
      {error && <p className="text-sm text-status-danger text-right">{error}</p>}
      <div className="flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack} disabled={submitting} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button size="lg" onClick={confirm} disabled={!therapist || submitting} className="gap-2">
          {submitting ? <><Sparkles className="h-4 w-4 animate-pulse" /> Booking...</> : <><Check className="h-4 w-4" /> Book — {formatMad(priceMad)}</>}
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-sm text-brand-ink-soft">{label}</span>
      <span className="font-medium text-brand-ink text-right">{value}</span>
    </div>
  );
}
