// app/admin/page.tsx
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { login } from "../../services/api";

export default function AdminLoginPage() {
  const [userName, setUserName] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const router = useRouter();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const data = await login(userName, password);
      if (typeof window !== "undefined") {
        localStorage.setItem("qc_token", data.token);
      }
      router.push("/admin/dashboard");
    } catch (err) {
      console.error(err);
      setError("نام کاربری یا رمز عبور نادرست است یا سرور در دسترس نیست.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl px-8 py-7 border border-slate-100">
        <h1 className="text-xl font-extrabold text-center mb-2 text-slate-900">
          ورود به پنل مدیریت مفاهیم قرآن
        </h1>
        <p className="text-xs text-center text-slate-500 mb-6">
          لطفاً با حساب ادمین وارد شوید
        </p>

        {error && (
          <div className="mb-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              نام کاربری یا ایمیل
            </label>
            <input
              type="text"
              className="
                w-full rounded-xl border border-emerald-400/70 bg-white
                px-3 py-2 text-sm text-slate-900
                placeholder:text-slate-400
                focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
              "
              placeholder="مثلاً admin"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              رمز عبور
            </label>
            <input
              type="password"
              className="
                w-full rounded-xl border border-slate-300 bg-white
                px-3 py-2 text-sm text-slate-900
                placeholder:text-slate-400
                focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
              "
              placeholder="رمز عبور ادمین"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="
              w-full mt-2 rounded-xl bg-emerald-600 text-white py-2.5 text-sm font-semibold
              hover:bg-emerald-700 transition disabled:opacity-60 disabled:cursor-not-allowed
            "
          >
            {busy ? "در حال ورود..." : "ورود"}
          </button>
        </form>
      </div>
    </div>
  );
}
