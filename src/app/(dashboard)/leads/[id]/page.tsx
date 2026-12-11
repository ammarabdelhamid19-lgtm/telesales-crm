import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { formatDate, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { ArrowRight, Phone, User, Building2, Mail, Calendar } from "lucide-react";
import { LogCallButton } from "../../my-leads/log-call-button";
import { UpdateStatusSelect } from "../../my-leads/update-status";
import { AssignLeadButton } from "../assign-button";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) return null;

  const { id } = await params;

  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      createdBy: { select: { name: true } },
      team: true,
      calls: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
      tasks: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
      activities: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { user: { select: { name: true } } },
      },
    },
  });

  if (!lead) notFound();

  if (
    session.user.role === "EMPLOYEE" &&
    lead.assignedToId !== session.user.id
  ) {
    redirect("/my-leads");
  }

  const employees = await prisma.user.findMany({
    where: { role: { in: ["EMPLOYEE", "ADMIN"] }, isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const outcomeLabels: Record<string, string> = {
    NO_ANSWER: "لم يرد",
    BUSY: "مشغول",
    INTERESTED: "مهتم",
    NOT_INTERESTED: "غير مهتم",
    CALLBACK: "طلب اتصال لاحق",
    CONVERTED: "تم التحويل",
    WRONG_NUMBER: "رقم خاطئ",
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <Link
            href={session.user.role === "EMPLOYEE" ? "/my-leads" : "/leads"}
            className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1 mb-2"
          >
            <ArrowRight className="h-4 w-4" />
            رجوع
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            {lead.name}
            <StatusBadge status={lead.status} />
          </h1>
          <p className="text-gray-500 mt-1 dir-ltr text-left font-mono">{lead.phone}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(session.user.role === "OWNER" || session.user.role === "ADMIN") && (
            <AssignLeadButton
              leadId={lead.id}
              currentAssigneeId={lead.assignedToId}
              employees={employees}
            />
          )}
          <UpdateStatusSelect leadId={lead.id} currentStatus={lead.status} />
          <LogCallButton leadId={lead.id} leadName={lead.name} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>بيانات الليد</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <div>
                    <div className="text-xs text-gray-500">التليفون</div>
                    <div className="font-medium dir-ltr">{lead.phone}</div>
                  </div>
                </div>
                {lead.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <div>
                      <div className="text-xs text-gray-500">البريد</div>
                      <div className="font-medium dir-ltr">{lead.email}</div>
                    </div>
                  </div>
                )}
                {lead.company && (
                  <div className="flex items-center gap-3">
                    <Building2 className="h-4 w-4 text-gray-400" />
                    <div>
                      <div className="text-xs text-gray-500">الشركة</div>
                      <div className="font-medium">{lead.company}</div>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-gray-400" />
                  <div>
                    <div className="text-xs text-gray-500">المسؤول</div>
                    <div className="font-medium">
                      {lead.assignedTo?.name || (
                        <span className="text-orange-500">غير معين</span>
                      )}
                    </div>
                  </div>
                </div>
                {lead.source && (
                  <div>
                    <div className="text-xs text-gray-500">المصدر</div>
                    <div className="font-medium">{lead.source}</div>
                  </div>
                )}
                {lead.value != null && (
                  <div>
                    <div className="text-xs text-gray-500">القيمة المحتملة</div>
                    <div className="font-medium text-green-600">
                      {lead.value.toLocaleString()} ج.م
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <div>
                    <div className="text-xs text-gray-500">تاريخ الإنشاء</div>
                    <div className="font-medium">{formatDate(lead.createdAt)}</div>
                  </div>
                </div>
              </div>
              {lead.notes && (
                <div className="mt-4 pt-4 border-t">
                  <div className="text-xs text-gray-500 mb-1">ملاحظات</div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{lead.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>سجل المكالمات ({lead.calls.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {lead.calls.length === 0 ? (
                <p className="text-center text-gray-500 py-8">لا توجد مكالمات مسجلة بعد</p>
              ) : (
                <div className="space-y-3">
                  {lead.calls.map((call) => (
                    <div key={call.id} className="rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-medium text-sm">
                          {outcomeLabels[call.outcome] || call.outcome}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDateTime(call.createdAt)}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-gray-500">بواسطة: {call.user.name}</div>
                      {call.notes && (
                        <p className="mt-2 text-sm text-gray-700 bg-gray-50 rounded p-2">{call.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>المهام المرتبطة</CardTitle>
            </CardHeader>
            <CardContent>
              {lead.tasks.length === 0 ? (
                <p className="text-sm text-gray-500">لا توجد مهام</p>
              ) : (
                <div className="space-y-2">
                  {lead.tasks.map((task) => (
                    <div
                      key={task.id}
                      className={`text-sm rounded border p-2 ${
                        task.completed ? "opacity-50 line-through" : ""
                      }`}
                    >
                      <div className="font-medium">{task.title}</div>
                      {task.dueDate && (
                        <div className="text-xs text-gray-500 mt-0.5">{formatDate(task.dueDate)}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>سجل النشاط</CardTitle>
            </CardHeader>
            <CardContent>
              {lead.activities.length === 0 ? (
                <p className="text-sm text-gray-500">لا يوجد نشاط</p>
              ) : (
                <div className="space-y-3">
                  {lead.activities.map((act) => (
                    <div key={act.id} className="text-sm border-b pb-2 last:border-0">
                      <div className="text-gray-800">{act.message}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {act.user?.name} • {formatDateTime(act.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
