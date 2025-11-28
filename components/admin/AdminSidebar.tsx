// components/admin/AdminSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { FC } from "react";

type MenuItem = {
  href: string;
  label: string;
};

const menuItems: MenuItem[] = [
  { href: "/admin/dashboard", label: "داشبورد" },
  { href: "/admin/categories", label: "دسته‌بندی‌ها" },
  { href: "/admin/concepts", label: "مفاهیم" },
];

const AdminSidebar: FC = () => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("qc_token");
    }
    router.push("/admin");
  };

  return (
    <aside
      className="
        fixed inset-y-0 right-0
        w-72
        bg-slate-900
        text-slate-100
        shadow-xl
        flex flex-col
      "
    >
      {/* عنوان بالا */}
      <div className="h-20 flex items-center justify-center border-b border-slate-800">
        <span className="text-xl font-bold tracking-tight">
          Quran<span className="text-emerald-400">Concepts</span>{" "}
          <span className="text-sm font-normal">Admin</span>
        </span>
      </div>

      {/* منو */}
      <nav className="flex-1 overflow-y-auto py-6">
        <ul className="space-y-3 px-4">
          {menuItems.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`
                    flex items-center justify-center
                    px-4 py-3 rounded-2xl
                    text-lg
                    transition-all
                    ${
                      active
                        ? "bg-emerald-500 text-slate-900 font-semibold shadow-md"
                        : "hover:bg-slate-800 hover:text-white text-slate-200"
                    }
                  `}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* دکمه خروج */}
      <div className="px-4 pb-2">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full mb-2 rounded-2xl border border-red-400 text-sm font-medium py-2 text-red-100 hover:bg-red-500/20 transition"
        >
          خروج از حساب
        </button>
      </div>

      {/* فوتر کوچک */}
      <div className="h-10 flex items-center justify-center text-[11px] text-slate-400 border-t border-slate-800">
        نسخه ۱.۰ پنل مدیریت
      </div>
    </aside>
  );
};

export default AdminSidebar;
