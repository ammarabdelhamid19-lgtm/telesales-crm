import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge, RoleBadge } from "@/components/ui/badge";
import { formatDate, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { ArrowRight, Phone, CheckCircle, TrendingUp, ListTodo } from "lucide-react";

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) return null;
  if (session.user.role === "EMPLOYEE") redirect("/my-leads");

  const { id } = await params;

  const employee = await prisma.user.findUnique({
    where: { id },
    include: {
      team: true,
      assignedLeads: {
        orderBy: { updatedAt: "desc" },
        take: 20,
      },
      calls: {
        orderBy: { createdAt: "desc" },
        take: 15,
        include: { lead: { select: { id: true, name: true, phone: true } } },
      },
      tasks: {
        orderBy: [{ completed: "asc" }, { dueDate: "asc" }],
        take: 10,
        include: { lead: { select: { id: true, name: true } } },
      },
      _count: {
        select: { assignedLeads: true, calls: true, tasks: true },
      },
    },
  });

  if (!employee) notFound();

  const convertedLeads = employee.assignedLeads.filter((l) => l.status === "CONVERTED");
  const conversionRate =
    employee._count.assignedLeads > 0
      ? ((convertedLeads.length / employee._count.assignedLeads) * 100).toFixed(1)
      : "0";
  const totalValue = convertedLeads.reduce((sum, l) => sum + (l.value || 0), 0);

  const allStatusCounts = await prisma.lead.groupBy({
    by: ["status"],
    where: { assignedToId: id },
    _count: true,
  });
  const statusMap: Record<string, number> = {};
  allStatusCounts.forEach((s) => {
    statusMap[s.status] = s._count;
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <Link href="/employees" className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1 mb-2">
          <ArrowRight className="h-4 w-4" />
          رجوع للموظفين
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              {employee.name}
              <RoleBadge role={employee.role} />
            </h1>
            <p className="text-gray-500 mt-1 dir-ltr text-left text-sm">{employee.email}</p>
            {employee.team && (
              <p className="text-sm text-gray-500">
                الفريق: {employee.team.nameAr || employee.team.name}
              </p>
            )}
          </div>
          <div className="text-sm text-gray-500">انضم في {formatDate(employee.createdAt)}</div>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-500">الليدز</CardTitle>
            <Phone className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employee._count.assignedLeads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-500">المكالمات</CardTitle>
            <Phone className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employee._count.calls}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-500">محول</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{convertedLeads.length}</div>
            <div className="text-xs text-gray-500">معدل {conversionRate}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-500">قيمة التحويلات</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalValue.toLocaleString()} ج.م</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>توزيع الليدز حسب الحالة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {[
              { key: "NEW", label: "جديد" },
              { key: "CONTACTED", label: "تم الاتصال" },
              { key: "INTERESTED", label: "مهتم" },
              { key: "FOLLOW_UP", label: "متابعة" },
              { key: "CONVERTED", label: "تم التحويل" },
              { key: "NOT_INTERESTED", label: "غير مهتم" },
              { key: "LOST", label: "ضائع" },
            ].map((s) => (
              <div key={s.key} className="rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium">
                {s.label}: {statusMap[s.key] || 0}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>أحدث الليدز المخصصة</CardTitle>
          </CardHeader>
          <CardContent>
            {employee.assignedLeads.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">لا توجد ليدز مخصصة</p>
            ) : (
              <div className="space-y-2">
                {employee.assignedLeads.map((lead) => (
                  <Link
                    key={lead.id}
                    href={`/leads/${lead.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50"
                  >
                    <div>
                      <div className="font-medium text-sm">{lead.name}</div>
                      <div className="text-xs text-gray-500 dir-ltr">{lead.phone}</div>
                    </div>
                    <StatusBadge status={lead.status} />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>أحدث المكالمات</CardTitle>
          </CardHeader>
          <CardContent>
            {employee.calls.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">لا توجد مكالمات</p>
            ) : (
              <div className="space-y-2">
                {employee.calls.map((call) => (
                  <div key={call.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <Link href={`/leads/${call.lead.id}`} className="font-medium text-blue-600 hover:underline">
                        {call.lead.name}
                      </Link>
                      <span className="text-xs text-gray-500">{formatDateTime(call.createdAt)}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{call.outcome}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListTodo className="h-5 w-5" />
            المهام ({employee._count.tasks})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {employee.tasks.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">لا توجد مهام</p>
          ) : (
            <div className="space-y-2">
              {employee.tasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-center justify-between rounded-lg border p-3 text-sm ${
                    task.completed ? "opacity-50" : ""
                  }`}
                >
                  <div>
                    <span className={task.completed ? "line-through" : "font-medium"}>
                      {task.title}
                    </span>
                    {task.lead && (
                      <span className="text-xs text-gray-500 mr-2"> — {task.lead.name}</span>
                    )}
                  </div>
                  {task.dueDate && (
                    <span className="text-xs text-gray-500">{formatDate(task.dueDate)}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
