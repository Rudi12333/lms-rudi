﻿"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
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
      className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-teal-200 transition hover:border-coral-500/40 hover:bg-coral-500/10 hover:text-coral-300"
    >
      Keluar
    </button>
  );
}
