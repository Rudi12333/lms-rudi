"use client";

import { useState } from "react";
import Link from "next/link";
import LoginCredentials from "./login-credentials";
import LoginSiswa, { type OpsiKelas } from "./login-siswa";
import { ROLES, ROLE_LABEL } from "@/lib/constants";

/**
 * Akun staff asli dari database yang ditampilkan sebagai tombol cepat
 * di halaman login. Siswa punya halaman login sendiri.
 */
export type AkunStaff = { role: string; name: string; email: string };

/**
 * Cadangan bila database kosong/tidak terhubung, supaya halaman login
 * tidak pernah crash dan tombol cepat tetap tersedia untuk demonstrasi.
 */
const DEMO_PERAN = [
  { role: "ADMIN", email: "admin@lms.sch.id" },
  { role: "GURU", email: "guru@lms.sch.id" },
  { role: "KEPSEK", email: "kepsek@lms.sch.id" },
  { role: "KURIKULUM", email: "kurikulum@lms.sch.id" },
] as const;

function Brand({ sub }: { sub: string }) {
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
export function LoginStaff({ akun = [] }: { akun?: AkunStaff[] }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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

        <LoginCredentials
          email={email}
          onEmailChange={setEmail}
          password={password}
          onPasswordChange={setPassword}
          demo={
            akun.length > 0
              ? akun.map((a) => ({
                  key: a.role,
                  label: `${ROLE_LABEL[a.role as (typeof ROLES)[number]] ?? a.role} — ${a.name}`,
                  email: a.email,
                }))
              : DEMO_PERAN.map((d) => ({
                  key: d.role,
                  label: ROLE_LABEL[d.role as (typeof ROLES)[number]],
                  email: d.email,
                }))
          }
          demoJudul={akun.length > 0 ? "Akun dari Database" : "Akun Demo"}
          demoKeterangan="Akun contoh untuk demonstrasi. Klik untuk mengisi email dan password demo."
        />
      </div>

      <div className="hairline-top glass rounded-2xl p-5">
        <p className="text-sm font-semibold text-soft">Siswa?</p>
        <p className="mt-1 text-xs text-teal-300/70">
          Siswa masuk lewat halaman khusus yang menampilkan daftar siswa per kelas.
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

/** Halaman login khusus siswa dengan pemilih kelas. */
export function LoginSiswaPage({ kelas }: { kelas: OpsiKelas[] }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Klik nama siswa mengisi email sekaligus password demo, sama seperti
  // klik tombol akun demo di halaman staff.
  function pilihSiswa(siswaEmail: string) {
    setEmail(siswaEmail);
    setPassword("password123");
  }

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
        <LoginCredentials
          email={email}
          onEmailChange={setEmail}
          password={password}
          onPasswordChange={setPassword}
        />
      </div>

      <LoginSiswa kelas={kelas} onPick={pilihSiswa} />

      <Link
        href="/login"
        className="block text-center text-xs font-medium text-teal-300/70 underline-offset-2 transition hover:text-soft hover:underline"
      >
        Bukan siswa? Masuk di sini
      </Link>
    </div>
  );
}
