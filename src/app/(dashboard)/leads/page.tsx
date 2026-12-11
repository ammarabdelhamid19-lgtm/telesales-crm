import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AssignLeadButton } from "./assign-button";
import { LeadStatusFilter } from "./status-filter";
import { CsvImportButton } from "@/components/leads/csv-import";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const session = await auth();
  if (!session?.user) return null;

  if (session.user.role === "EMPLOYEE") {
    redirect("/my-leads");
  }

  const params = await searchParams;
  const status = params.status;
  const q = params.q;

  const where: any = {};
  if (status && status !== "ALL") {
    where.status = status;
  }
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { phone: { contains: q } },
      { company: { contains: q } },
    ];
  }

  const leads = await prisma.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      assignedTo: { select: { id: true, name: true } },
      createdBy: { select: { name: true } },
    },
  });

  const employees = await prisma.user.findMany({
    where: { role: { in: ["EMPLOYEE", "ADMIN"] }, isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة الليدز</h1>
          <p className="text-gray-500 mt-1">
            إجمالي {leads.length} ليد • يمكنك تعيينها للموظفين
          </p>
        </div>
        <div className="flex gap-2">
          <CsvImportButton />
          <Link href="/leads/new">
            <Button>
              <Plus className="h-4 w-4" />
              إضافة ليد جديد
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <LeadStatusFilter currentStatus={status || "ALL"} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>قائمة الليدز</CardTitle>
        </CardHeader>
        <CardContent>
          {leads.length === 0 ? (
            <p className="text-center text-gray-500 py-12">لا توجد ليدز</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-right">
                    <th className="pb-3 font-medium text-gray-500">الاسم</th>
                    <th className="pb-3 font-medium text-gray-500">التليفون</th>
                    <th className="pb-3 font-medium text-gray-500">الشركة</th>
                    <th className="pb-3 font-medium text-gray-500">المصدر</th>
                    <th className="pb-3 font-medium text-gray-500">الحالة</th>
                    <th className="pb-3 font-medium text-gray-500">المسؤول</th>
                    <th className="pb-3 font-medium text-gray-500">القيمة</th>
                    <th className="pb-3 font-medium text-gray-500">التاريخ</th>
                    <th className="pb-3 font-medium text-gray-500">إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 font-medium">
                        <Link href={`/leads/${lead.id}`} className="text-blue-600 hover:underline">
                          {lead.name}
                        </Link>
                      </td>
                      <td className="py-3 dir-ltr text-left font-mono text-xs">{lead.phone}</td>
                      <td className="py-3">{lead.company || "-"}</td>
                      <td className="py-3">{lead.source || "-"}</td>
                      <td className="py-3"><StatusBadge status={lead.status} /></td>
                      <td className="py-3">
                        {lead.assignedTo ? (
                          <span className="text-gray-900">{lead.assignedTo.name}</span>
                        ) : (
                          <span className="text-orange-500 font-medium">غير معين</span>
                        )}
                      </td>
                      <td className="py-3">
                        {lead.value ? `${lead.value.toLocaleString()} ج.م` : "-"}
                      </td>
                      <td className="py-3 text-gray-500">{formatDate(lead.createdAt)}</td>
                      <td className="py-3">
                        <AssignLeadButton
                          leadId={lead.id}
                          currentAssigneeId={lead.assignedToId}
                          employees={employees}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
