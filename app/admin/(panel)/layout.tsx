// app/admin/(panel)/layout.tsx
"use client";

import type { ReactNode } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import useRequireAuth from "@/hooks/useRequireAuth";

type AdminPanelLayoutProps = {
  children: ReactNode;
};

export default function AdminPanelLayout({ children }: AdminPanelLayoutProps) {
  // گارد احراز هویت
  useRequireAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminSidebar />

      <main className="mr-72 p-6">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800">
            پنل مدیریت مفاهیم قرآن
          </h1>
        </header>

        <div className="bg-white rounded-2xl shadow p-5">{children}</div>
      </main>
    </div>
  );
}
