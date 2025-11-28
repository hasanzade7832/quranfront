// hooks/useRequireAuth.ts
"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function useRequireAuth() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("qc_token");
    if (!token) {
      router.replace("/admin"); // اگر توکن نیست، برگرد لاگین
    }
  }, [router]);
}
