"use client";

import { useRouter } from "next/navigation";

const statuses = [
  { value: "NEW", label: "جديد" },
  { value: "CONTACTED", label: "تم الاتصال" },
  { value: "INTERESTED", label: "مهتم" },
  { value: "FOLLOW_UP", label: "متابعة" },
  { value: "NOT_INTERESTED", label: "غير مهتم" },
  { value: "CONVERTED", label: "تم التحويل" },
  { value: "LOST", label: "ضائع" },
];

export function UpdateStatusSelect({
  leadId,
  currentStatus,
}: {
  leadId: string;
  currentStatus: string;
}) {
  const router = useRouter();

  async function onChange(status: string) {
    await fetch("/api/leads/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, status }),
    });
    router.refresh();
  }

  return (
    <select
      value={currentStatus}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
    >
      {statuses.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}
