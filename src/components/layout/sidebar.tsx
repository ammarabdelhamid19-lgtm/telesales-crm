"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Phone,
  ListTodo,
  BarChart3,
  Settings,
  UserCircle,
  LogOut,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useI18n } from "@/lib/i18n/context";
import { LanguageSwitcher } from "./language-switcher";
import { NotificationBell } from "@/components/notifications/notification-bell";

interface SidebarProps {
  role: string;
  userName: string;
}

export function Sidebar({ role, userName }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useI18n();

  const employeeLinks = [
    { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/my-leads", label: t("myLeads"), icon: Phone },
    { href: "/tasks", label: t("tasks"), icon: ListTodo },
  ];

  const adminLinks = [
    { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/leads", label: t("leads"), icon: Phone },
    { href: "/my-leads", label: t("myLeads"), icon: UserCircle },
    { href: "/tasks", label: t("tasks"), icon: ListTodo },
    { href: "/employees", label: t("employees"), icon: Users },
    { href: "/reports", label: t("reports"), icon: BarChart3 },
  ];

  const ownerLinks = [
    ...adminLinks,
    { href: "/settings", label: t("settings"), icon: Settings },
  ];

  const links =
    role === "OWNER" ? ownerLinks : role === "ADMIN" ? adminLinks : employeeLinks;

  const roleLabel =
    role === "OWNER" ? t("owner") : role === "ADMIN" ? t("admin") : t("employee");

  return (
    <aside className="fixed right-0 top-0 z-40 h-screen w-64 border-l border-gray-200 bg-white">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4">
          <h1 className="text-lg font-bold text-blue-600">{t("appName")}</h1>
          <div className="flex items-center gap-1">
            <NotificationBell />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="border-b border-gray-200 px-6 py-4">
          <p className="text-sm font-medium text-gray-900">{userName}</p>
          <p className="text-xs text-gray-500">{roleLabel}</p>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive =
              pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700 hover:bg-gray-50"
                )}
              >
                <Icon className="h-5 w-5" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-gray-200 p-4">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            {t("logout")}
          </button>
        </div>
      </div>
    </aside>
  );
}
