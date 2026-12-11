import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { leadId, outcome, notes, duration } = await req.json();
  if (!leadId || !outcome) {
    return NextResponse.json({ error: "leadId and outcome required" }, { status: 400 });
  }
  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }
  if (session.user.role === "EMPLOYEE" && lead.assignedToId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const call = await prisma.call.create({
    data: {
      leadId,
      userId: session.user.id,
      outcome,
      notes: notes || null,
      duration: duration || null,
    },
  });
  const statusMap: Record<string, string> = {
    INTERESTED: "INTERESTED",
    NOT_INTERESTED: "NOT_INTERESTED",
    CALLBACK: "FOLLOW_UP",
    CONVERTED: "CONVERTED",
    WRONG_NUMBER: "LOST",
  };
  const newStatus = statusMap[outcome];
  await prisma.lead.update({
    where: { id: leadId },
    data: {
      lastContactAt: new Date(),
      ...(newStatus ? { status: newStatus as any } : { status: "CONTACTED" }),
    },
  });
  await prisma.activity.create({
    data: {
      type: "CALL_LOGGED",
      message: `تم تسجيل مكالمة: ${outcome}`,
      userId: session.user.id,
      leadId,
    },
  });
  return NextResponse.json({ success: true, call });
}
