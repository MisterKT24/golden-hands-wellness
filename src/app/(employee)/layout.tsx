import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === "ADMIN") {
    redirect("/admin");
  }
  return <div className="min-h-screen">{children}</div>;
}
