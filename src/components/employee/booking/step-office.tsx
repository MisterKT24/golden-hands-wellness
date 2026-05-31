"use client";
import { Building2, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function StepOffice({
  companyName, officeAddress, onContinue,
}: { companyName: string; officeAddress: string; onContinue: () => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-display-section text-brand-ink">Your office.</h1>
        <p className="mt-2 text-brand-ink-soft">We deliver every session to your workplace. Confirm the address below.</p>
      </div>
      <Card className="p-8 flex items-start gap-5">
        <div className="h-14 w-14 rounded-3xl bg-brand-lavender/15 grid place-items-center shrink-0">
          <Building2 className="h-6 w-6 text-brand-lavender-ink" strokeWidth={1.5} />
        </div>
        <div>
          <p className="text-eyebrow text-brand-ink-soft">Workplace</p>
          <p className="font-display text-2xl text-brand-ink mt-1">{companyName}</p>
          <p className="text-brand-ink-soft mt-1">{officeAddress}</p>
        </div>
      </Card>
      <div className="flex justify-end">
        <Button size="lg" onClick={onContinue} className="gap-2">Continue <ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
