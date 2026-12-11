import { prisma } from "./prisma";

export async function createNotification({
  userId,
  title,
  message,
  type,
  link,
}: {
  userId: string;
  title: string;
  message: string;
  type: "LEAD_ASSIGNED" | "TASK_ASSIGNED" | "LEAD_CONVERTED" | "TASK_DUE" | "SYSTEM";
  link?: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        link: link || null,
      },
    });
  } catch (e) {
    console.error("Failed to create notification:", e);
  }
}

export async function notifyLeadAssigned(
  assigneeId: string,
  leadName: string,
  leadId: string
) {
  await createNotification({
    userId: assigneeId,
    title: "ليد جديد مخصص لك",
    message: `تم تعيين الليد "${leadName}" لك`,
    type: "LEAD_ASSIGNED",
    link: `/leads/${leadId}`,
  });
}

export async function notifyTaskAssigned(
  assigneeId: string,
  taskTitle: string
) {
  await createNotification({
    userId: assigneeId,
    title: "مهمة جديدة",
    message: `تم تعيين مهمة: ${taskTitle}`,
    type: "TASK_ASSIGNED",
    link: "/tasks",
  });
}
