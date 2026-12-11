import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar role={session.user.role} userName={session.user.name} />
      <main className="min-h-screen md:mr-64">
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
