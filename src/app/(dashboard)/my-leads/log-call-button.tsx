"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";

const outcomes = [
  { value: "NO_ANSWER", label: "لم يرد" },
  { value: "BUSY", label: "مشغول" },
  { value: "INTERESTED", label: "مهتم" },
  { value: "NOT_INTERESTED", label: "غير مهتم" },
  { value: "CALLBACK", label: "طلب اتصال لاحق" },
  { value: "CONVERTED", label: "تم التحويل" },
  { value: "WRONG_NUMBER", label: "رقم خاطئ" },
];

export function LogCallButton({ leadId, leadName }: { leadId: string; leadName: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState("NO_ANSWER");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      await fetch("/api/calls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, outcome, notes }),
      });
      setOpen(false);
      setNotes("");
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Phone className="h-4 w-4" />
        تسجيل مكالمة
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl" dir="rtl">
            <h3 className="text-lg font-semibold mb-1">تسجيل مكالمة</h3>
            <p className="text-sm text-gray-500 mb-4">{leadName}</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">نتيجة المكالمة</label>
                <select
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  {outcomes.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ملاحظات</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  placeholder="ماذا قال العميل؟"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>إلغاء</Button>
                <Button onClick={submit} disabled={loading}>{loading ? "جاري الحفظ..." : "حفظ"}</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
