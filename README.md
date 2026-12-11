# Telesales CRM

نظام إدارة علاقات العملاء للتيل سيلز — Next.js + Prisma + Role-based access

## GitHub

https://github.com/ammarabdelhamid19-lgtm/telesales-crm

## الأدوار

| الدور | الصلاحيات |
|-------|-----------|
| OWNER | كل شيء + الإعدادات |
| ADMIN | تعيين ليدز + تقارير + متابعة |
| EMPLOYEE | ليدزه + مكالمات + مهام |

## التشغيل المحلي

```bash
git clone https://github.com/ammarabdelhamid19-lgtm/telesales-crm.git
cd telesales-crm
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

افتح http://localhost:3000

### حسابات تجريبية

| الدور | الإيميل | كلمة المرور |
|-------|---------|-------------|
| مالك | owner@crm.com | owner123 |
| مدير | admin@crm.com | admin123 |
| موظف | ahmed@crm.com | emp123 |

## النشر على Vercel (مهم)

### 1) قاعدة بيانات Postgres (مطلوبة على Vercel)

SQLite لا يعمل على Vercel. أنشئ قاعدة مجانية:

1. ادخل https://neon.tech وسجّل
2. Create Project → انسخ `DATABASE_URL`

### 2) تجهيز Prisma للإنتاج

في `prisma/schema.prisma` غيّر:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### 3) ربط المشروع في Vercel

1. ادخل https://vercel.com/new
2. Import Git Repository → اختر `telesales-crm`
3. Framework: Next.js (تلقائي)
4. Environment Variables أضف:

| Name | Value |
|------|-------|
| `DATABASE_URL` | رابط Neon Postgres |
| `NEXTAUTH_SECRET` | نص عشوائي طويل (مثلاً من `openssl rand -base64 32`) |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` (بعد أول deploy حدّثه) |

5. Deploy

### 4) بعد أول Deploy

من جهازك (مع نفس DATABASE_URL للإنتاج):

```bash
export DATABASE_URL="postgresql://...neon..."
npx prisma db push
npx tsx prisma/seed.ts
```

أو أضف في package.json script `postinstall`: `prisma generate` (موجود).

ثم حدّث `NEXTAUTH_URL` في Vercel ليطابق الدومين النهائي وأعد Deploy.

## الميزات

- ليدز + تعيين + استيراد CSV
- تسجيل مكالمات + حالات
- مهام + إشعارات
- تقارير أداء
- عربي / إنجليزي
- صفحات تفاصيل الليد والموظف
