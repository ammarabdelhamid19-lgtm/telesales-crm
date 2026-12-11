"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface Employee {
  id: string;
  name: string;
}

export function AssignLeadButton({
  leadId,
  currentAssigneeId,
  employees,
}: {
  leadId: string;
  currentAssigneeId: string | null;
  employees: Employee[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function assign(userId: string | null) {
    setLoading(true);
    try {
      await fetch("/api/leads/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, userId }),
      });
      setOpen(false);
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <Button
        size="sm"
        variant="outline"
        onClick={() => setOpen(!open)}
        disabled={loading}
      >
        تعيين
      </Button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-full mt-1 z-50 w-48 rounded-lg border border-gray-200 bg-white shadow-lg py-1">
            <button
              onClick={() => assign(null)}
              className="w-full text-right px-3 py-2 text-sm hover:bg-gray-50 text-orange-600"
            >
              إلغاء التعيين
            </button>
            <div className="border-t border-gray-100 my-1" />
            {employees.map((emp) => (
              <button
                key={emp.id}
                onClick={() => assign(emp.id)}
                className={`w-full text-right px-3 py-2 text-sm hover:bg-gray-50 ${
                  currentAssigneeId === emp.id
                    ? "bg-blue-50 text-blue-700 font-medium"
                    : ""
                }`}
              >
                {emp.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
