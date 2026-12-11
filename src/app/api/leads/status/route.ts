import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { leadId, status } = await req.json();

  if (!leadId || !status) {
    return NextResponse.json(
      { error: "leadId and status required" },
      { status: 400 }
    );
  }

  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  if (
    session.user.role === "EMPLOYEE" &&
    lead.assignedToId !== session.user.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.lead.update({
    where: { id: leadId },
    data: { status },
  });

  await prisma.activity.create({
    data: {
      type: "STATUS_CHANGED",
      message: `تم تغيير الحالة إلى ${status}`,
      userId: session.user.id,
      leadId,
    },
  });

  return NextResponse.json({ success: true, lead: updated });
}
