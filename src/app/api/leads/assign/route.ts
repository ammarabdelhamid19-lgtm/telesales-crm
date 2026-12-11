import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { notifyLeadAssigned } from "@/lib/notifications";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role === "EMPLOYEE") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { leadId, userId } = await req.json();
  if (!leadId) {
    return NextResponse.json({ error: "leadId required" }, { status: 400 });
  }
  const lead = await prisma.lead.update({
    where: { id: leadId },
    data: { assignedToId: userId || null },
  });
  await prisma.activity.create({
    data: {
      type: userId ? "LEAD_ASSIGNED" : "LEAD_UNASSIGNED",
      message: userId ? "تم تعيين الليد لموظف" : "تم إلغاء تعيين الليد",
      userId: session.user.id,
      leadId,
    },
  });
  if (userId) {
    await notifyLeadAssigned(userId, lead.name, lead.id);
  }
  return NextResponse.json({ success: true, lead });
}
