import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role === "EMPLOYEE") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const { name, phone, email, company, source, value, notes } = body;
  if (!name || !phone) {
    return NextResponse.json({ error: "name and phone are required" }, { status: 400 });
  }
  const lead = await prisma.lead.create({
    data: {
      name, phone,
      email: email || null,
      company: company || null,
      source: source || null,
      value: value || null,
      notes: notes || null,
      createdById: session.user.id,
      teamId: session.user.teamId || null,
    },
  });
  await prisma.activity.create({
    data: {
      type: "LEAD_CREATED",
      message: `تم إنشاء ليد جديد: ${name}`,
      userId: session.user.id,
      leadId: lead.id,
    },
  });
  return NextResponse.json({ success: true, lead });
}

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const assignedToMe = searchParams.get("mine") === "1";
  const where: any = {};
  if (status) where.status = status;
  if (assignedToMe || session.user.role === "EMPLOYEE") {
    where.assignedToId = session.user.id;
  }
  const leads = await prisma.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { assignedTo: { select: { id: true, name: true } } },
  });
  return NextResponse.json(leads);
}
