import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { CreateTaskButton } from "@/components/tasks/create-task";
import { CompleteTaskCheckbox } from "@/components/tasks/complete-task";
import Link from "next/link";

export default async function TasksPage() {
  const session = await auth();
  if (!session?.user) return null;

  const isEmployee = session.user.role === "EMPLOYEE";
  const canAssign = session.user.role === "OWNER" || session.user.role === "ADMIN";

  const tasks = await prisma.task.findMany({
    where: isEmployee ? { userId: session.user.id } : undefined,
    orderBy: [{ completed: "asc" }, { dueDate: "asc" }],
    include: {
      user: { select: { name: true } },
      lead: { select: { id: true, name: true, phone: true } },
    },
  });

  const employees = canAssign
    ? await prisma.user.findMany({
        where: { isActive: true, role: { in: ["EMPLOYEE", "ADMIN"] } },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      })
    : [];

  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEmployee ? "مهامي" : "المهام"}
          </h1>
          <p className="text-gray-500 mt-1">
            {pending.length} مهمة معلقة • {done.length} مكتملة
          </p>
        </div>
        <CreateTaskButton employees={employees} canAssign={canAssign} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>المهام المعلقة</CardTitle>
        </CardHeader>
        <CardContent>
          {pending.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              لا توجد مهام معلقة 🎉
            </p>
          ) : (
            <div className="space-y-3">
              {pending.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 rounded-lg border p-4"
                >
                  <CompleteTaskCheckbox taskId={task.id} completed={false} />
                  <div className="flex-1">
                    <div className="font-medium">{task.title}</div>
                    {task.description && (
                      <p className="text-sm text-gray-500 mt-1">
                        {task.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                      {!isEmployee && <span>المسؤول: {task.user.name}</span>}
                      {task.lead && (
                        <Link
                          href={`/leads/${task.lead.id}`}
                          className="text-blue-600 hover:underline"
                        >
                          ليد: {task.lead.name}
                        </Link>
                      )}
                      {task.dueDate && (
                        <span
                          className={
                            new Date(task.dueDate) < new Date()
                              ? "text-red-600 font-medium"
                              : ""
                          }
                        >
                          الاستحقاق: {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {done.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>المهام المكتملة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {done.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 rounded-lg border p-3 opacity-60"
                >
                  <CompleteTaskCheckbox taskId={task.id} completed={true} />
                  <span className="text-sm line-through">{task.title}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
