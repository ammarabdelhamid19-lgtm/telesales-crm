import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Phone, Users, CheckCircle, TrendingUp } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const { role, id: userId } = session.user;

  let totalLeads = 0;
  let newLeads = 0;
  let convertedLeads = 0;
  let recentLeads: any[] = [];
  let employeeStats: any[] = [];

  if (role === "EMPLOYEE") {
    totalLeads = await prisma.lead.count({ where: { assignedToId: userId } });
    newLeads = await prisma.lead.count({
      where: { assignedToId: userId, status: "NEW" },
    });
    convertedLeads = await prisma.lead.count({
      where: { assignedToId: userId, status: "CONVERTED" },
    });
    recentLeads = await prisma.lead.findMany({
      where: { assignedToId: userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { assignedTo: true },
    });
  } else {
    totalLeads = await prisma.lead.count();
    newLeads = await prisma.lead.count({ where: { status: "NEW" } });
    convertedLeads = await prisma.lead.count({ where: { status: "CONVERTED" } });
    recentLeads = await prisma.lead.findMany({
      orderBy: { updatedAt: "desc" },
      take: 8,
      include: { assignedTo: true },
    });
    employeeStats = await prisma.user.findMany({
      where: { role: "EMPLOYEE", isActive: true },
      include: {
        _count: { select: { assignedLeads: true, calls: true } },
        assignedLeads: {
          where: { status: "CONVERTED" },
          select: { id: true },
        },
      },
    });
  }

  const conversionRate =
    totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : "0";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          مرحباً، {session.user.name} 👋
        </h1>
        <p className="text-gray-500 mt-1">
          {role === "EMPLOYEE"
            ? "إليك ملخص أعمالك اليومية"
            : "نظرة عامة على أداء الفريق"}
        </p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-500">إجمالي الليدز</CardTitle>
            <Phone className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLeads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-500">ليدز جديدة</CardTitle>
            <Users className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{newLeads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-500">تم التحويل</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{convertedLeads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-500">معدل التحويل</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversionRate}%</div>
          </CardContent>
        </Card>
      </div>

      {role !== "EMPLOYEE" && employeeStats.length > 0 && (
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
                    <th className="pb-3 font-medium text-gray-500">معدل</th>
                  </tr>
                </thead>
                <tbody>
                  {employeeStats.map((emp) => {
                    const conv = emp.assignedLeads.length;
                    const total = emp._count.assignedLeads;
                    const rate = total > 0 ? ((conv / total) * 100).toFixed(0) : "0";
                    return (
                      <tr key={emp.id} className="border-b last:border-0">
                        <td className="py-3 font-medium">
                          <Link href={`/employees/${emp.id}`} className="text-blue-600 hover:underline">
                            {emp.name}
                          </Link>
                        </td>
                        <td className="py-3">{total}</td>
                        <td className="py-3">{emp._count.calls}</td>
                        <td className="py-3">{conv}</td>
                        <td className="py-3 font-medium">{rate}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>
            {role === "EMPLOYEE" ? "أحدث ليدزي" : "أحدث الليدز"}
          </CardTitle>
          <Link
            href={role === "EMPLOYEE" ? "/my-leads" : "/leads"}
            className="text-sm text-blue-600 hover:underline"
          >
            عرض الكل ←
          </Link>
        </CardHeader>
        <CardContent>
          {recentLeads.length === 0 ? (
            <p className="text-gray-500 text-center py-8">لا توجد ليدز بعد</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-right">
                    <th className="pb-3 font-medium text-gray-500">الاسم</th>
                    <th className="pb-3 font-medium text-gray-500">التليفون</th>
                    <th className="pb-3 font-medium text-gray-500">الحالة</th>
                    {role !== "EMPLOYEE" && (
                      <th className="pb-3 font-medium text-gray-500">المسؤول</th>
                    )}
                    <th className="pb-3 font-medium text-gray-500">التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.map((lead) => (
                    <tr key={lead.id} className="border-b last:border-0">
                      <td className="py-3 font-medium">
                        <Link href={`/leads/${lead.id}`} className="text-blue-600 hover:underline">
                          {lead.name}
                        </Link>
                      </td>
                      <td className="py-3 dir-ltr text-left">{lead.phone}</td>
                      <td className="py-3">
                        <StatusBadge status={lead.status} />
                      </td>
                      {role !== "EMPLOYEE" && (
                        <td className="py-3">
                          {lead.assignedTo?.name || (
                            <span className="text-orange-500">غير معين</span>
                          )}
                        </td>
                      )}
                      <td className="py-3 text-gray-500">
                        {formatDate(lead.createdAt)}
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
