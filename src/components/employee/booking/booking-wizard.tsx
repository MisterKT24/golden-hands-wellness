"use client";
import { useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { BookingProgress } from "./booking-progress";
import { BookingSummaryChip, type WizardState } from "./booking-summary-chip";
import { StepOffice } from "./step-office";
import { StepDuration } from "./step-duration";
import { StepWhen } from "./step-when";
import { StepConfirm, type AssignedTherapist } from "./step-confirm";
import { StepSuccess } from "./step-success";
import { combineDateAndSlot } from "@/lib/booking";

type StepNum = 1 | 2 | 3 | 4 | 5; // 5 = success

export function BookingWizard({
  companyName, officeAddress,
}: { companyName: string; officeAddress: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const stepFromUrl = Number(params.get("step") ?? "1");
  const [step, setStep] = useState<StepNum>(
    [1, 2, 3, 4, 5].includes(stepFromUrl) ? (stepFromUrl as StepNum) : 1
  );
  const [durationMin, setDurationMin] = useState<30 | 60 | null>(null);
  const [scheduledAt, setScheduledAt] = useState<Date | null>(null);
  const [therapist, setTherapist] = useState<{ id: string; name: string; avatarUrl: string } | null>(null);
  const [whenSel, setWhenSel] = useState<{ date: Date | null; time: string | null }>({ date: null, time: null });

  const goTo = useCallback((next: StepNum) => {
    setStep(next);
    router.replace(`/book?step=${next}`, { scroll: false });
  }, [router]);

  const setWhen = useCallback((v: { date: Date | null; time: string | null }) => {
    setWhenSel(v);
    if (v.date && v.time) {
      setScheduledAt(combineDateAndSlot(v.date, v.time));
    } else {
      setScheduledAt(null);
    }
  }, []);

  const handleTherapistResolved = useCallback((t: AssignedTherapist) => {
    setTherapist(t);
  }, []);

  const handleBooked = useCallback((_b: { id: string }, t: AssignedTherapist) => {
    setTherapist(t);
    goTo(5);
  }, [goTo]);

  const wizardState: WizardState = {
    officeAddress,
    durationMin,
    scheduledAt,
    therapist,
  };

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
      <div className="max-w-2xl space-y-8 w-full">
        {step !== 5 && <BookingProgress step={step as 1 | 2 | 3 | 4} />}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === 1 && (
              <StepOffice
                companyName={companyName}
                officeAddress={officeAddress}
                onContinue={() => goTo(2)}
              />
            )}
            {step === 2 && (
              <StepDuration
                value={durationMin}
                onChange={setDurationMin}
                onBack={() => goTo(1)}
                onContinue={() => goTo(3)}
              />
            )}
            {step === 3 && (
              <StepWhen
                value={whenSel}
                onChange={setWhen}
                onBack={() => goTo(2)}
                onContinue={() => goTo(4)}
              />
            )}
            {step === 4 && scheduledAt && durationMin && (
              <StepConfirm
                officeAddress={officeAddress}
                scheduledAt={scheduledAt}
                durationMin={durationMin}
                onBack={() => goTo(3)}
                onTherapistResolved={handleTherapistResolved}
                onBooked={handleBooked}
              />
            )}
            {step === 5 && scheduledAt && durationMin && therapist && (
              <StepSuccess
                scheduledAt={scheduledAt}
                durationMin={durationMin}
                therapist={therapist}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <BookingSummaryChip state={wizardState} />
    </div>
  );
}
