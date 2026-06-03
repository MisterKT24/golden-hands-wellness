"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, User as UserIcon } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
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
    if (!res.ok) {
      setError("This is a demo. Try sara@atlaslabs.co or karim@atlaslabs.co.");
      setLoading(false); return;
    }
    router.push(data.redirect ?? "/dashboard");
  }

  return (
    <>
      <h1 className="font-display text-4xl text-brand-ink mb-2">Create your account.</h1>
      <p className="text-brand-ink-soft mb-8">Two weeks free. No card required.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Full name</Label>
          <div className="relative">
            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="name" value={name} onChange={e => setName(e.target.value)} className="pl-11" required />
          </div>
        </div>
        <div>
          <Label htmlFor="email">Work email</Label>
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
          {loading ? "Creating..." : "Create account"}
        </Button>
      </form>
      <p className="mt-8 text-sm text-brand-ink-soft text-center">
        Already have an account? <Link href="/sign-in" className="text-brand-lavender-ink hover:underline">Sign in</Link>
      </p>
      <p className="mt-6 text-xs text-brand-ink-soft/70 text-center">
        Demo: enter <span className="font-mono">sara@atlaslabs.co</span> (or <span className="font-mono">karim@…</span>) to use a seeded account.
      </p>
    </>
  );
}
