import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ReportsPage() {
  const session = await auth();
  if (!session?.user) return null;
  if (session.user.role === "EMPLOYEE") redirect("/my-leads");

  const totalLeads = await prisma.lead.count();
  const byStatus = await prisma.lead.groupBy({
    by: ["status"],
    _count: true,
  });
  const statusMap: Record<string, number> = {};
  byStatus.forEach((s) => {
    statusMap[s.status] = s._count;
  });

  const converted = statusMap["CONVERTED"] || 0;
  const rate = totalLeads > 0 ? ((converted / totalLeads) * 100).toFixed(1) : "0";

  const employees = await prisma.user.findMany({
    where: { role: "EMPLOYEE", isActive: true },
    include: {
      _count: { select: { assignedLeads: true, calls: true } },
      assignedLeads: {
        where: { status: "CONVERTED" },
        select: { id: true, value: true },
      },
    },
  });

  const totalCalls = await prisma.call.count();
  const labels: Record<string, string> = {
    NEW: "جديد",
    CONTACTED: "تم الاتصال",
    INTERESTED: "مهتم",
    FOLLOW_UP: "متابعة",
    NOT_INTERESTED: "غير مهتم",
    CONVERTED: "تم التحويل",
    LOST: "ضائع",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">التقارير</h1>
        <p className="text-gray-500 mt-1">تحليل أداء المبيعات والفريق</p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">إجمالي الليدز</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLeads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">محول</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{converted}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">معدل التحويل</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rate}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">المكالمات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCalls}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>توزيع الليدز حسب الحالة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {Object.entries(labels).map(([key, label]) => (
              <div
                key={key}
                className="rounded-lg bg-gray-50 px-4 py-3 text-sm font-medium"
              >
                {label}: {statusMap[key] || 0}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>أداء الموظفين</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-right">
                  <th className="pb-3 font-medium text-gray-500">الموظف</th>
                  <th className="pb-3 font-medium text-gray-500">الليدز</th>
                  <th className="pb-3 font-medium text-gray-500">المكالمات</th>
                  <th className="pb-3 font-medium text-gray-500">محول</th>
                  <th className="pb-3 font-medium text-gray-500">قيمة التحويلات</th>
                  <th className="pb-3 font-medium text-gray-500">معدل</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => {
                  const conv = emp.assignedLeads.length;
                  const total = emp._count.assignedLeads;
                  const value = emp.assignedLeads.reduce(
                    (s, l) => s + (l.value || 0),
                    0
                  );
                  const r = total > 0 ? ((conv / total) * 100).toFixed(0) : "0";
                  return (
                    <tr key={emp.id} className="border-b last:border-0">
                      <td className="py-3 font-medium">{emp.name}</td>
                      <td className="py-3">{total}</td>
                      <td className="py-3">{emp._count.calls}</td>
                      <td className="py-3">{conv}</td>
                      <td className="py-3">{value.toLocaleString()} ج.م</td>
                      <td className="py-3 font-medium">{r}%</td>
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
