import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RoleBadge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export default async function EmployeesPage() {
  const session = await auth();
  if (!session?.user) return null;
  if (session.user.role === "EMPLOYEE") redirect("/my-leads");

  const employees = await prisma.user.findMany({
    where: { isActive: true },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    include: {
      team: true,
      _count: {
        select: {
          assignedLeads: true,
          calls: true,
        },
      },
      assignedLeads: {
        where: { status: "CONVERTED" },
        select: { id: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">الموظفين</h1>
        <p className="text-gray-500 mt-1">إدارة ومتابعة أداء فريق العمل</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>قائمة الموظفين ({employees.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-right">
                  <th className="pb-3 font-medium text-gray-500">الاسم</th>
                  <th className="pb-3 font-medium text-gray-500">البريد</th>
                  <th className="pb-3 font-medium text-gray-500">الدور</th>
                  <th className="pb-3 font-medium text-gray-500">الفريق</th>
                  <th className="pb-3 font-medium text-gray-500">الليدز</th>
                  <th className="pb-3 font-medium text-gray-500">المكالمات</th>
                  <th className="pb-3 font-medium text-gray-500">محول</th>
                  <th className="pb-3 font-medium text-gray-500">معدل التحويل</th>
                  <th className="pb-3 font-medium text-gray-500">تاريخ الانضمام</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => {
                  const converted = emp.assignedLeads.length;
                  const total = emp._count.assignedLeads;
                  const rate =
                    total > 0 ? ((converted / total) * 100).toFixed(0) : "0";
                  return (
                    <tr key={emp.id} className="border-b last:border-0">
                      <td className="py-3 font-medium">
                        <Link
                          href={`/employees/${emp.id}`}
                          className="text-blue-600 hover:underline"
                        >
                          {emp.name}
                        </Link>
                      </td>
                      <td className="py-3 text-gray-500 dir-ltr text-left text-xs">
                        {emp.email}
                      </td>
                      <td className="py-3">
                        <RoleBadge role={emp.role} />
                      </td>
                      <td className="py-3">
                        {emp.team?.nameAr || emp.team?.name || "-"}
                      </td>
                      <td className="py-3">{total}</td>
                      <td className="py-3">{emp._count.calls}</td>
                      <td className="py-3">{converted}</td>
                      <td className="py-3 font-medium">{rate}%</td>
                      <td className="py-3 text-gray-500">
                        {formatDate(emp.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
