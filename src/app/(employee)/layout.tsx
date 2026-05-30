import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { EmployeeSidebar } from "@/components/employee/employee-sidebar";
import { EmployeeTopbar } from "@/components/employee/employee-topbar";

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === "ADMIN") redirect("/admin");
  return (
    <div className="min-h-screen flex bg-surface-base">
      <EmployeeSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <EmployeeTopbar />
        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
