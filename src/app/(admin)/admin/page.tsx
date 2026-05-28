import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { Logo } from "@/components/shared/logo";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function AdminPlaceholder() {
  const user = await currentUser();
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
      <Logo className="mb-12" />
      <Card className="p-10 text-center">
        <Badge variant="gold" className="mb-4">Admin</Badge>
        <p className="text-eyebrow text-brand-lavender-ink">Signed in</p>
        <h1 className="font-display text-4xl text-brand-ink mt-3">Welcome, {user?.name?.split(" ")[0]}.</h1>
        <p className="mt-4 text-brand-ink-soft">The corporate admin dashboard ships in phase 4.</p>
        <div className="mt-8 flex gap-3 justify-center">
          <Button asChild variant="secondary"><Link href="/">Back to landing</Link></Button>
          <form action="/api/auth/sign-out" method="POST">
            <Button type="submit" variant="ghost">Sign out</Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
