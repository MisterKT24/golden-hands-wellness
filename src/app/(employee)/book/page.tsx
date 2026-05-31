import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { BookingWizard } from "@/components/employee/booking/booking-wizard";

export const metadata = { title: "Book a massage — Golden Hands" };

export default async function BookPage() {
  const user = await requireUser();
  const company = await prisma.company.findUnique({ where: { id: user.companyId } });
  if (!company) redirect("/dashboard");
  return (
    <div className="max-w-6xl mx-auto">
      <BookingWizard companyName={company.name} officeAddress={company.officeAddress} />
    </div>
  );
}
