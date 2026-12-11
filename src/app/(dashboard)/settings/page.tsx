import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) return null;
  if (session.user.role !== "OWNER") redirect("/dashboard");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">الإعدادات</h1>
        <p className="text-gray-500 mt-1">إعدادات النظام (للمالك فقط)</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>معلومات الحساب</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <span className="text-sm text-gray-500">الاسم:</span>
            <p className="font-medium">{session.user.name}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">البريد:</span>
            <p className="font-medium dir-ltr text-left">{session.user.email}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">الدور:</span>
            <p className="font-medium">مالك النظام (OWNER)</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>ملاحظات</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600 space-y-2">
          <p>• يمكنك إضافة مستخدمين جدد من خلال الـ Seed أو قاعدة البيانات حالياً.</p>
          <p>• للإنتاج: غيّر DATABASE_URL إلى Postgres (Neon أو Vercel Postgres).</p>
        </CardContent>
      </Card>
    </div>
  );
}
