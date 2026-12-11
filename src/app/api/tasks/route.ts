import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { notifyTaskAssigned } from "@/lib/notifications";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const { title, description, dueDate, leadId, userId } = body;
  if (!title) {
    return NextResponse.json({ error: "title required" }, { status: 400 });
  }
  let assigneeId = session.user.id;
  if (userId && (session.user.role === "OWNER" || session.user.role === "ADMIN")) {
    assigneeId = userId;
  }
  const task = await prisma.task.create({
    data: {
      title,
      description: description || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      leadId: leadId || null,
      userId: assigneeId,
    },
  });
  await prisma.activity.create({
    data: {
      type: "TASK_CREATED",
      message: `تم إنشاء مهمة: ${title}`,
      userId: session.user.id,
      leadId: leadId || null,
    },
  });
  if (assigneeId !== session.user.id) {
    await notifyTaskAssigned(assigneeId, title);
  }
  return NextResponse.json({ success: true, task });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { taskId, completed } = await req.json();
  if (!taskId) {
    return NextResponse.json({ error: "taskId required" }, { status: 400 });
  }
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (session.user.role === "EMPLOYEE" && task.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const updated = await prisma.task.update({
    where: { id: taskId },
    data: { completed: !!completed },
  });
  return NextResponse.json({ success: true, task: updated });
}
