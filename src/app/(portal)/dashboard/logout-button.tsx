"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={
        compact
          ? "rounded-md border border-slate-700 bg-[#161c24] px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-rose-700 hover:bg-rose-950/60 hover:text-rose-200"
          : "w-full rounded-lg border border-slate-700 bg-[#161c24] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-700 hover:bg-rose-950/60 hover:text-rose-200"
      }
    >
      Keluar
    </button>
  );
}
