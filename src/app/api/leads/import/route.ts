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

  try {
    const body = await req.json();
    const { leads } = body as {
      leads: Array<{
        name: string;
        phone: string;
        email?: string;
        company?: string;
        source?: string;
        value?: number;
        notes?: string;
      }>;
    };

    if (!Array.isArray(leads) || leads.length === 0) {
      return NextResponse.json({ error: "No leads provided" }, { status: 400 });
    }

    const validLeads = leads.filter((l) => l.name && l.phone);
    if (validLeads.length === 0) {
      return NextResponse.json(
        { error: "No valid leads (name and phone required)" },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(
      validLeads.map((l) =>
        prisma.lead.create({
          data: {
            name: l.name.trim(),
            phone: String(l.phone).trim(),
            email: l.email?.trim() || null,
            company: l.company?.trim() || null,
            source: l.source?.trim() || "CSV Import",
            value: l.value ? Number(l.value) : null,
            notes: l.notes?.trim() || null,
            createdById: session.user.id,
            teamId: session.user.teamId || null,
          },
        })
      )
    );

    await prisma.activity.create({
      data: {
        type: "LEADS_IMPORTED",
        message: `تم استيراد ${created.length} ليد من CSV`,
        userId: session.user.id,
      },
    });

    return NextResponse.json({
      success: true,
      imported: created.length,
      skipped: leads.length - validLeads.length,
    });
  } catch (e: any) {
    console.error("Import error:", e);
    return NextResponse.json(
      { error: e.message || "Import failed" },
      { status: 500 }
    );
  }
}
