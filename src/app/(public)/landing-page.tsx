import Link from "next/link";
import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const PERAN = [
  {
    role: "Admin",
    desc: "Kelola pengguna, kelas, dan seluruh data sekolah.",
    kelas: "bg-violet-500/15 text-violet-100 ring-violet-400/30",
  },
  {
    role: "Guru",
    desc: "Buat tugas, buat jadwal, dan nilai hasil pekerjaan siswa.",
    kelas: "bg-cyan-500/15 text-cyan-100 ring-cyan-400/30",
  },
  {
    role: "Siswa",
    desc: "Lihat jadwal, kumpulkan tugas, dan pantau nilai.",
    kelas: "bg-emerald-500/15 text-emerald-100 ring-emerald-400/30",
  },
  {
    role: "Kepsek",
    desc: "Pantau performa sekolah dan terima pengumuman.",
    kelas: "bg-amber-500/15 text-amber-100 ring-amber-400/30",
  },
  {
    role: "Kurikulum",
    desc: "Susun kelas, mata pelajaran, dan jadwal pelajaran.",
    kelas: "bg-sky-500/15 text-sky-100 ring-sky-400/30",
  },
];

const FITUR = [
  {
    judul: "Kelola Kelas",
    desc: "Susun kelas beserta tingkat, jurusan, wali kelas, dan anggotanya.",
    ikon: "M3 6h18M3 12h18M3 18h18",
    warna: "from-sky-500/25 to-blue-500/10 text-sky-200 ring-sky-400/30",
  },
  {
    judul: "Mata Pelajaran",
    desc: "Tentukan mapel tiap kelas serta guru pengampunya.",
    ikon: "M4 5h16v14H4zM9 5v14",
    warna: "from-violet-500/25 to-indigo-500/10 text-violet-200 ring-violet-400/30",
  },
  {
    judul: "Jadwal & Tugas",
    desc: "Buat jadwal mengajar dan tugas tanpa bentrok waktu.",
    ikon: "M12 8v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    warna: "from-cyan-500/25 to-teal-500/10 text-cyan-200 ring-cyan-400/30",
  },
  {
    judul: "Penilaian",
    desc: "Nilai tugas dan nilai akhir per semester siswa.",
    ikon: "M9 12l2 2 4-4M12 3l2.5 2.5L19 3l-1 5 3 3-5 2-2 5-2-5-5-2 3-3-1-5 4.5 2.5L12 3z",
    warna: "from-amber-500/25 to-orange-500/10 text-amber-200 ring-amber-400/30",
  },
  {
    judul: "Pengumuman",
    desc: "Terbitkan pengumuman untuk semua pengguna atau per peran.",
    ikon: "M3 11v2a1 1 0 001 1h3l5 4V6L7 10H4a1 1 0 00-1 1zM16 9a4 4 0 010 6",
    warna: "from-rose-500/25 to-pink-500/10 text-rose-200 ring-rose-400/30",
  },
  {
    judul: "Rapor Digital",
    desc: "Rekap nilai siswa per kelas dan pantau dari dashboard kepsek.",
    ikon: "M9 17v-2m4 2v-4m4 4v-6M5 21h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z",
    warna: "from-emerald-500/25 to-green-500/10 text-emerald-200 ring-emerald-400/30",
  },
];

async function getStatistik() {
  try {
    const [siswa, guru, kelas, mapel] = await Promise.all([
      prisma.user.count({ where: { role: "SISWA", isActive: true } }),
      prisma.user.count({ where: { role: "GURU", isActive: true } }),
      prisma.kelas.count(),
      prisma.mapel.count(),
    ]);
    return { siswa, guru, kelas, mapel };
  } catch {
    // Landing page harus tetap tampil walau database belum siap / seed belum dijalankan.
    return null;
  }
}

export default async function LandingPage() {
  // Sudah login -> langsung ke dashboard, landing hanya untuk tamu.
  const session = await getActiveSession();
  if (session) redirect(ROLE_HOME[session.role]);

  const stat = await getStatistik();

  const statistik = stat
    ? [
        { label: "Siswa Aktif", value: stat.siswa },
        { label: "Guru", value: stat.guru },
        { label: "Kelas", value: stat.kelas },
        { label: "Mata Pelajaran", value: stat.mapel },
      ]
    : [];

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-teal-100">
      {/* ---------------- Latar ---------------- */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/cn-hero.jpg')" }}
        aria-hidden
      />
      {/* Overlay gelap teal agar foto menyatu dan teks tetap terbaca. */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-ink/90 via-ink/80 to-ink/95"
        aria-hidden
      />
      <div className="aurora" aria-hidden />
      <div className="grid-lines" aria-hidden />

      <div className="relative z-10">
        {/* ---------------- Header ---------------- */}
        <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/60 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="Logo LMS Syahrudin"
                className="glow h-10 w-10 rounded-xl object-cover"
              />
              <div>
                <p className="text-sm font-semibold tracking-wide text-white">
                  LMS Syahrudin
                </p>
                <p className="text-xs text-teal-300/70">Learning Management System</p>
              </div>
            </div>
            <nav className="flex items-center gap-2 text-sm">
              <a href="#fitur" className="hidden rounded-lg px-3 py-2 text-teal-200/80 transition hover:bg-white/5 hover:text-white sm:block">Fitur</a>
              <a href="#peran" className="hidden rounded-lg px-3 py-2 text-teal-200/80 transition hover:bg-white/5 hover:text-white sm:block">Peran</a>
              <Link href="/login/siswa" className="rounded-lg px-3 py-2 font-medium text-teal-200/80 transition hover:bg-white/5 hover:text-white">Siswa</Link>
              <Link href="/login" className="glow-hover rounded-lg bg-gradient-to-r from-brand to-brand-light px-4 py-2 font-semibold text-white">Masuk</Link>
            </nav>
          </div>
        </header>

        {/* ---------------- Hero ---------------- */}
        <section className="mx-auto max-w-6xl px-6 pt-20 pb-14 text-center">
          <p className="glass mx-auto inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-soft">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-light opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-light" />
            </span>
            Sekolah SmKNu · Sistem Informasi Akademik
          </p>

          <h1 className="text-gradient mt-7 text-4xl font-bold tracking-tight sm:text-6xl">
            Kelola Pembelajaran
            <br />
            dalam Satu Tempat
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-teal-100/60">
            Platform terpadu untuk admin, guru, siswa, kepala sekolah, dan kurikulum.
            Dari data kelas sampai penilaian, semua tercatat rapi dan mudah dipantau.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="glow-hover rounded-xl bg-gradient-to-r from-brand to-brand-light px-6 py-3 text-sm font-semibold text-white"
            >
              Masuk sebagai Staff
            </Link>
            <Link
              href="/login/siswa"
              className="glass rounded-xl px-6 py-3 text-sm font-semibold text-teal-100 transition hover:border-brand-light/40 hover:text-white"
            >
              Masuk sebagai Siswa
            </Link>
          </div>

          {statistik.length > 0 ? (
            <dl className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
              {statistik.map((s) => (
                <div
                  key={s.label}
                  className="hairline-top glass rounded-2xl px-4 py-6 transition hover:border-brand-light/30"
                >
                  <dt className="text-xs font-medium tracking-wider text-teal-100/60 uppercase">
                    {s.label}
                  </dt>
                  <dd className="text-gradient mt-1.5 text-3xl font-bold">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </section>

        {/* ---------------- Fitur ---------------- */}
        <section id="fitur" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-20">
          <h2 className="text-2xl font-bold text-white">Fitur Utama</h2>
          <p className="mt-2 text-sm text-teal-100/60">
            Semua yang dibutuhkan sekolah untuk menjalankan pembelajaran digital.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FITUR.map((f) => (
              <article
                key={f.judul}
                className="hairline-top glass group rounded-2xl p-6 transition hover:-translate-y-1 hover:border-white/20"
              >
                <span className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ring-1 ${f.warna}`}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <path d={f.ikon} />
                  </svg>
                </span>
                <h3 className="text-sm font-semibold text-white">{f.judul}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-teal-100/60">{f.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------- Peran ---------------- */}
        <section id="peran" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-20">
          <h2 className="text-2xl font-bold text-white">Masuk Sesuai Peran</h2>
          <p className="mt-2 text-sm text-teal-100/60">
            Setiap pengguna hanya melihat menu dan hak akses sesuai perannya.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PERAN.map((p) => (
              <div
                key={p.role}
                className={`hairline-top glass group rounded-2xl p-5 transition hover:-translate-y-1 hover:border-brand-light/40 ${p.kelas}`}
              >
                <span className="inline-block rounded-full px-3 py-1 text-xs font-semibold ring-1">
                  {p.role}
                </span>
                <p className="mt-3 text-xs leading-relaxed text-teal-100/60">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- CTA ---------------- */}
        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="glass relative overflow-hidden rounded-3xl px-6 py-14 text-center">
            <div
              className="absolute inset-x-0 -top-24 h-48 bg-gradient-to-b from-brand/25 to-transparent blur-3xl"
              aria-hidden
            />
            <h2 className="relative text-2xl font-bold text-white sm:text-3xl">
              Siap Mulai?
            </h2>
            <p className="relative mx-auto mt-3 max-w-md text-sm text-teal-100/60">
              Gunakan akun yang diberikan administrator sekolah untuk masuk ke dashboard
              Anda.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="glow-hover rounded-xl bg-white/10 border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
              >
                Masuk sebagai Staff
              </Link>
              <Link
                href="/login/siswa"
                className="glass rounded-xl border-white/20 px-6 py-3 text-sm font-semibold text-teal-100 transition hover:border-brand-light/50 hover:bg-white/5"
              >
                Masuk sebagai Siswa
              </Link>
            </div>
          </div>
        </section>

        {/* ---------------- Footer ---------------- */}
        <footer className="border-t border-white/10 bg-mid/30">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-7 text-xs text-teal-300/70 sm:flex-row">
            <p>LMS Syahrudin · Learning Management System</p>
            <p>Hak cipta © {new Date().getFullYear()}</p>
          </div>
        </footer>
      </div>
    </main>
  );
}
