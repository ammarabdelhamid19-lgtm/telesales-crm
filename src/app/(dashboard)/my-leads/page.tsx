import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { LogCallButton } from "./log-call-button";
import { UpdateStatusSelect } from "./update-status";

export default async function MyLeadsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const leads = await prisma.lead.findMany({
    where: { assignedToId: session.user.id },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    include: {
      calls: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const byStatus = {
    NEW: leads.filter((l) => l.status === "NEW").length,
    CONTACTED: leads.filter((l) => l.status === "CONTACTED").length,
    INTERESTED: leads.filter((l) => l.status === "INTERESTED").length,
    FOLLOW_UP: leads.filter((l) => l.status === "FOLLOW_UP").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">ليدزي</h1>
        <p className="text-gray-500 mt-1">
          لديك {leads.length} ليد مخصص • ركز على الجديد والمتابعة
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-lg bg-blue-50 p-4 text-center">
          <div className="text-2xl font-bold text-blue-700">{byStatus.NEW}</div>
          <div className="text-xs text-blue-600">جديد</div>
        </div>
        <div className="rounded-lg bg-yellow-50 p-4 text-center">
          <div className="text-2xl font-bold text-yellow-700">{byStatus.CONTACTED}</div>
          <div className="text-xs text-yellow-600">تم الاتصال</div>
        </div>
        <div className="rounded-lg bg-green-50 p-4 text-center">
          <div className="text-2xl font-bold text-green-700">{byStatus.INTERESTED}</div>
          <div className="text-xs text-green-600">مهتم</div>
        </div>
        <div className="rounded-lg bg-purple-50 p-4 text-center">
          <div className="text-2xl font-bold text-purple-700">{byStatus.FOLLOW_UP}</div>
          <div className="text-xs text-purple-600">متابعة</div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>قائمة ليدزي</CardTitle>
        </CardHeader>
        <CardContent>
          {leads.length === 0 ? (
            <p className="text-center text-gray-500 py-12">
              لا توجد ليدز مخصصة لك حالياً. انتظر تعيين المدير.
            </p>
          ) : (
            <div className="space-y-3">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-gray-200 p-4 hover:bg-gray-50"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/leads/${lead.id}`}
                        className="font-semibold text-gray-900 hover:text-blue-600"
                      >
                        {lead.name}
                      </Link>
                      <StatusBadge status={lead.status} />
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                      <span className="dir-ltr font-mono">{lead.phone}</span>
                      {lead.company && <span>{lead.company}</span>}
                      {lead.value && (
                        <span className="text-green-600 font-medium">
                          {lead.value.toLocaleString()} ج.م
                        </span>
                      )}
                      <span>{formatDate(lead.createdAt)}</span>
                    </div>
                    {lead.notes && (
                      <p className="mt-1 text-sm text-gray-600 truncate">{lead.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <UpdateStatusSelect leadId={lead.id} currentStatus={lead.status} />
                    <LogCallButton leadId={lead.id} leadName={lead.name} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
