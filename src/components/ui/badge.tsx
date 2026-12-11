import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-800",
  CONTACTED: "bg-yellow-100 text-yellow-800",
  INTERESTED: "bg-green-100 text-green-800",
  FOLLOW_UP: "bg-purple-100 text-purple-800",
  NOT_INTERESTED: "bg-gray-100 text-gray-800",
  CONVERTED: "bg-emerald-100 text-emerald-800",
  LOST: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  NEW: "جديد",
  CONTACTED: "تم الاتصال",
  INTERESTED: "مهتم",
  FOLLOW_UP: "متابعة",
  NOT_INTERESTED: "غير مهتم",
  CONVERTED: "تم التحويل",
  LOST: "ضائع",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusColors[status] || "bg-gray-100 text-gray-800"
      )}
    >
      {statusLabels[status] || status}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    OWNER: "bg-purple-100 text-purple-800",
    ADMIN: "bg-blue-100 text-blue-800",
    EMPLOYEE: "bg-gray-100 text-gray-800",
  };
  const labels: Record<string, string> = {
    OWNER: "مالك",
    ADMIN: "مدير",
    EMPLOYEE: "موظف",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colors[role] || "bg-gray-100 text-gray-800"
      )}
    >
      {labels[role] || role}
    </span>
  );
}
