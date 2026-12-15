"use client";

import Link from "next/link";
import LoginCredentials from "./login-credentials";

export function Brand({ sub }: { sub: string }) {
  return (
    <div className="mb-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="Logo LMS Syahrudin"
        className="glow mx-auto mb-3 h-12 w-12 rounded-xl object-cover"
      />
      <h1 className="text-xl font-bold text-white">LMS Syahrudin</h1>
      <p className="mt-1 text-sm text-teal-300/70">{sub}</p>
    </div>
  );
}

/** Halaman login untuk Admin, Guru, Kepsek, dan Kurikulum. */
export function LoginStaff() {
  return (
    <div className="w-full max-w-md space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-300/80 transition hover:text-white"
      >
        <span aria-hidden>←</span> Kembali ke Beranda
      </Link>

      <div className="hairline-top glass rounded-2xl p-8">
        <Brand sub="Learning Management System" />
        <LoginCredentials />
      </div>

      <div className="hairline-top glass rounded-2xl p-5">
        <p className="text-sm font-semibold text-soft">Siswa?</p>
        <p className="mt-1 text-xs text-teal-300/70">
          Siswa masuk lewat halaman khusus siswa.
        </p>
        <Link
          href="/login/siswa"
          className="glow-hover mt-3 inline-block rounded-lg bg-gradient-to-r from-brand to-brand-light px-4 py-2 text-sm font-semibold text-white"
        >
          Masuk sebagai siswa
        </Link>
      </div>
    </div>
  );
}
