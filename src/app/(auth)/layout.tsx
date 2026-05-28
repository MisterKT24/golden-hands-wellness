import { Logo } from "@/components/shared/logo";
import { Orbs } from "@/components/shared/orbs";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <Logo className="mb-12" />
          {children}
        </div>
      </div>
      <div className="hidden md:flex relative items-center justify-center overflow-hidden bg-gradient-to-br from-brand-lavender/30 via-brand-blue/30 to-brand-gold/20">
        <Orbs intensity="strong" />
        <div className="relative text-center px-12">
          <p className="font-display text-5xl text-brand-ink leading-tight">Free your mind.</p>
          <p className="mt-4 text-brand-ink-soft max-w-sm mx-auto">Professional massage services delivered directly to you.</p>
        </div>
      </div>
    </div>
  );
}
