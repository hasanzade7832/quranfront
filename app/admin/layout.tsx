// app/admin/layout.tsx
"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import AdminSidebar from "../../components/admin/AdminSidebar";

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin";

  // صفحه لاگین: بدون سایدبار و بدون لی‌آوت خاص
  if (isLoginPage) {
    return <>{children}</>;
  }

  // بقیه صفحات ادمین
  return (
    <div className="h-screen bg-slate-100 overflow-hidden flex">
      <AdminSidebar />

      <main className="flex-1 h-full overflow-y-auto p-4">
        {/* فقط خود فرم‌ها و جدول‌ها، بدون هدر و بدون کارت اضافه */}
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
