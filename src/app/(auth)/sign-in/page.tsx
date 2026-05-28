"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("sara@atlaslabs.co");
  const [password, setPassword] = useState("demo");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null);
    const res = await fetch("/api/auth/sign-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Sign in failed"); setLoading(false); return; }
    router.push(data.redirect ?? "/dashboard");
  }

  return (
    <>
      <h1 className="font-display text-4xl text-brand-ink mb-2">Welcome back.</h1>
      <p className="text-brand-ink-soft mb-8">Sign in to your Golden Hands account.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="pl-11" required />
          </div>
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="pl-11" required />
          </div>
        </div>
        {error && <p className="text-sm text-status-danger">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-brand-ink-soft">
        <span className="flex-1 h-px bg-surface-border" /> or continue with <span className="flex-1 h-px bg-surface-border" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" type="button">Google</Button>
        <Button variant="secondary" type="button">Microsoft</Button>
      </div>
      <p className="mt-8 text-sm text-brand-ink-soft text-center">
        New here? <Link href="/sign-up" className="text-brand-lavender-ink hover:underline">Create an account</Link>
      </p>
      <p className="mt-6 text-xs text-brand-ink-soft/70 text-center">
        Demo: <span className="font-mono">sara@atlaslabs.co</span> or <span className="font-mono">amine@atlaslabs.co</span>, any password.
      </p>
    </>
  );
}
