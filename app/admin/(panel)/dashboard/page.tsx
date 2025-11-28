// app/admin/dashboard/page.tsx
"use client";

import useRequireAuth from "../../../../hooks/useRequireAuth";

export default function DashboardPage() {
  useRequireAuth();

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-slate-800">داشبورد</h2>
      <p className="text-sm text-slate-600">
        به پنل مدیریت خوش آمدید. از منوی سمت راست می‌توانید دسته‌بندی‌ها و
        مفاهیم را مدیریت کنید.
      </p>
    </div>
  );
}
