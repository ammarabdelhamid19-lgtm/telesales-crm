"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Upload, FileSpreadsheet, X } from "lucide-react";

export function CsvImportButton() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null);
  const [allLeads, setAllLeads] = useState<any[]>([]);

  function parseCsv(text: string) {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) return [];

    const headers = lines[0].split(/[,;\t]/).map((h) => h.trim().toLowerCase());
    const nameIdx = headers.findIndex((h) =>
      ["name", "الاسم", "اسم", "full name", "fullname"].includes(h)
    );
    const phoneIdx = headers.findIndex((h) =>
      ["phone", "التليفون", "تليفون", "mobile", "رقم", "telephone"].includes(h)
    );
    const emailIdx = headers.findIndex((h) =>
      ["email", "البريد", "ايميل", "e-mail"].includes(h)
    );
    const companyIdx = headers.findIndex((h) =>
      ["company", "الشركة", "شركة", "organization"].includes(h)
    );
    const sourceIdx = headers.findIndex((h) =>
      ["source", "المصدر", "مصدر"].includes(h)
    );
    const valueIdx = headers.findIndex((h) =>
      ["value", "القيمة", "amount", "قيمة"].includes(h)
    );
    const notesIdx = headers.findIndex((h) =>
      ["notes", "ملاحظات", "note", "comment"].includes(h)
    );

    if (nameIdx === -1 || phoneIdx === -1) {
      throw new Error("الملف يجب أن يحتوي على أعمدة الاسم (name) والتليفون (phone)");
    }

    const leads = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(/[,;\t]/).map((c) => c.trim().replace(/^"|"$/g, ""));
      if (!cols[nameIdx] || !cols[phoneIdx]) continue;
      leads.push({
        name: cols[nameIdx],
        phone: cols[phoneIdx],
        email: emailIdx >= 0 ? cols[emailIdx] : undefined,
        company: companyIdx >= 0 ? cols[companyIdx] : undefined,
        source: sourceIdx >= 0 ? cols[sourceIdx] : "CSV Import",
        value: valueIdx >= 0 && cols[valueIdx] ? parseFloat(cols[valueIdx]) : undefined,
        notes: notesIdx >= 0 ? cols[notesIdx] : undefined,
      });
    }
    return leads;
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setResult(null);
    try {
      const text = await file.text();
      const leads = parseCsv(text);
      if (leads.length === 0) {
        setError("لم يتم العثور على بيانات صالحة في الملف");
        return;
      }
      setAllLeads(leads);
      setPreview(leads.slice(0, 10));
      setOpen(true);
    } catch (err: any) {
      setError(err.message || "فشل قراءة الملف");
    }
  }

  async function confirmImport() {
    if (!allLeads.length) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads: allLeads }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل الاستيراد");
      setResult({ imported: data.imported, skipped: data.skipped });
      setPreview([]);
      setAllLeads([]);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.txt"
        className="hidden"
        onChange={handleFile}
      />
      <Button variant="outline" onClick={() => inputRef.current?.click()}>
        <Upload className="h-4 w-4" />
        استيراد CSV
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between border-b p-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-green-600" />
                استيراد ليدز من CSV
              </h3>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
              )}
              {result && (
                <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  تم استيراد {result.imported} ليد بنجاح
                  {result.skipped > 0 && ` (تم تجاهل ${result.skipped})`}
                </div>
              )}
              {preview.length > 0 && !result && (
                <>
                  <p className="text-sm text-gray-600">
                    معاينة أول {preview.length} صف (من أصل {allLeads.length}):
                  </p>
                  <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-3 py-2 text-right">الاسم</th>
                          <th className="px-3 py-2 text-right">التليفون</th>
                          <th className="px-3 py-2 text-right">الشركة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.map((l, i) => (
                          <tr key={i} className="border-t">
                            <td className="px-3 py-2">{l.name}</td>
                            <td className="px-3 py-2 dir-ltr">{l.phone}</td>
                            <td className="px-3 py-2">{l.company || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>إلغاء</Button>
                    <Button onClick={confirmImport} disabled={loading}>
                      {loading ? "جاري الاستيراد..." : `استيراد ${allLeads.length} ليد`}
                    </Button>
                  </div>
                </>
              )}
              {result && (
                <div className="flex justify-end">
                  <Button onClick={() => { setOpen(false); setResult(null); }}>إغلاق</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
