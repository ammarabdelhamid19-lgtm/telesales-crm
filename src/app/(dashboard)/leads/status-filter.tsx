"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const statuses = [
  { value: "ALL", label: "الكل" },
  { value: "NEW", label: "جديد" },
  { value: "CONTACTED", label: "تم الاتصال" },
  { value: "INTERESTED", label: "مهتم" },
  { value: "FOLLOW_UP", label: "متابعة" },
  { value: "NOT_INTERESTED", label: "غير مهتم" },
  { value: "CONVERTED", label: "تم التحويل" },
  { value: "LOST", label: "ضائع" },
];

export function LeadStatusFilter({ currentStatus }: { currentStatus: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setStatus(status: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    router.push(`/leads?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((s) => (
        <button
          key={s.value}
          onClick={() => setStatus(s.value)}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
            currentStatus === s.value
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          )}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
