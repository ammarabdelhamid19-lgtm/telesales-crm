import { PrismaClient, Role, LeadStatus } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const salesTeam = await prisma.team.upsert({
    where: { id: "team-sales" },
    update: {},
    create: {
      id: "team-sales",
      name: "Sales & Marketing",
      nameAr: "المبيعات والتسويق",
      description: "Telesales and marketing team",
    },
  });

  await prisma.team.upsert({
    where: { id: "team-support" },
    update: {},
    create: {
      id: "team-support",
      name: "Customer Support",
      nameAr: "خدمة العملاء والدعم",
    },
  });

  const ownerPass = await hash("owner123", 10);
  const adminPass = await hash("admin123", 10);
  const empPass = await hash("emp123", 10);

  const owner = await prisma.user.upsert({
    where: { email: "owner@crm.com" },
    update: {},
    create: {
      email: "owner@crm.com",
      name: "مالك النظام",
      passwordHash: ownerPass,
      role: Role.OWNER,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@crm.com" },
    update: {},
    create: {
      email: "admin@crm.com",
      name: "مدير المبيعات",
      passwordHash: adminPass,
      role: Role.ADMIN,
      teamId: salesTeam.id,
    },
  });

  const emp1 = await prisma.user.upsert({
    where: { email: "ahmed@crm.com" },
    update: {},
    create: {
      email: "ahmed@crm.com",
      name: "أحمد محمد",
      passwordHash: empPass,
      role: Role.EMPLOYEE,
      teamId: salesTeam.id,
    },
  });

  const emp2 = await prisma.user.upsert({
    where: { email: "sara@crm.com" },
    update: {},
    create: {
      email: "sara@crm.com",
      name: "سارة علي",
      passwordHash: empPass,
      role: Role.EMPLOYEE,
      teamId: salesTeam.id,
    },
  });

  const leadsData = [
    {
      name: "محمد حسن",
      phone: "01012345678",
      email: "mohamed@example.com",
      company: "شركة الأمل",
      source: "Facebook",
      status: LeadStatus.NEW,
      value: 5000,
      assignedToId: emp1.id,
      createdById: owner.id,
      teamId: salesTeam.id,
    },
    {
      name: "فاطمة أحمد",
      phone: "01123456789",
      email: "fatma@example.com",
      company: "متجر النور",
      source: "Google",
      status: LeadStatus.CONTACTED,
      value: 3000,
      assignedToId: emp1.id,
      createdById: admin.id,
      teamId: salesTeam.id,
    },
    {
      name: "خالد يوسف",
      phone: "01234567890",
      company: "مؤسسة النجاح",
      source: "Referral",
      status: LeadStatus.INTERESTED,
      value: 12000,
      assignedToId: emp2.id,
      createdById: admin.id,
      teamId: salesTeam.id,
    },
    {
      name: "نورا سعيد",
      phone: "01512345678",
      email: "nora@example.com",
      source: "WhatsApp",
      status: LeadStatus.FOLLOW_UP,
      value: 2500,
      assignedToId: emp2.id,
      createdById: owner.id,
      teamId: salesTeam.id,
    },
    {
      name: "عمرو طارق",
      phone: "01098765432",
      company: "شركة المستقبل",
      source: "Cold Call",
      status: LeadStatus.NEW,
      value: 8000,
      createdById: admin.id,
      teamId: salesTeam.id,
    },
  ];

  for (const lead of leadsData) {
    await prisma.lead.create({ data: lead });
  }

  await prisma.task.create({
    data: {
      title: "متابعة محمد حسن",
      description: "اتصل به بخصوص العرض المقدم",
      dueDate: new Date(Date.now() + 86400000),
      userId: emp1.id,
    },
  });

  await prisma.task.create({
    data: {
      title: "إرسال عرض سعر لخالد",
      dueDate: new Date(Date.now() + 172800000),
      userId: emp2.id,
    },
  });

  await prisma.notification.create({
    data: {
      userId: emp1.id,
      title: "ليد جديد مخصص لك",
      message: 'تم تعيين الليد "محمد حسن" لك',
      type: "LEAD_ASSIGNED",
      link: "/my-leads",
    },
  });

  await prisma.notification.create({
    data: {
      userId: emp1.id,
      title: "مهمة جديدة",
      message: "تم تعيين مهمة: متابعة محمد حسن",
      type: "TASK_ASSIGNED",
      link: "/tasks",
    },
  });

  await prisma.notification.create({
    data: {
      userId: admin.id,
      title: "مرحباً بك",
      message: "نظام Telesales CRM جاهز للاستخدام",
      type: "SYSTEM",
    },
  });

  console.log("✅ Seed completed successfully!");
  console.log("\n--- Login Credentials ---");
  console.log("Owner  : owner@crm.com / owner123");
  console.log("Admin  : admin@crm.com / admin123");
  console.log("Employee 1: ahmed@crm.com / emp123");
  console.log("Employee 2: sara@crm.com / emp123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
