"use client";

import Link from "next/link";
import LoginCredentials from "./login-credentials";
import { Brand } from "./login-layouts";

/** Halaman login khusus siswa: form email + password saja. */
export function LoginSiswaPage() {
  return (
    <div className="w-full max-w-md space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-300/80 transition hover:text-white"
      >
        <span aria-hidden>←</span> Kembali ke Beranda
      </Link>

      <div className="hairline-top glass rounded-2xl p-8">
        <Brand sub="Portal Siswa" />
        <LoginCredentials />
      </div>

      <Link
        href="/login"
        className="block text-center text-xs font-medium text-teal-300/70 underline-offset-2 transition hover:text-soft hover:underline"
      >
        Bukan siswa? Masuk di sini
      </Link>
    </div>
  );
}
