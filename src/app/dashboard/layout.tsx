import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { ROLE_LABEL, ROLE_COLOR, type Role } from "@/lib/constants";
import LogoutButton from "./logout-button";

type NavItem = { href: string; label: string; img: string };

// Ikon SVG mini monokrom (flat) supaya sidebar konsisten dengan tema.
const NAV: Record<Role, NavItem[]> = {
  OKUS: [
    { href: "/dashboard/okus", label: "Ringkasan", img: "/icons/grid.svg" },
    { href: "/dashboard/profil", label: "Profil", img: "/icons/user.svg" },
  ],
  ADMIN: [
    { href: "/dashboard/admin", label: "Ringkasan", img: "/icons/grid.svg" },
    { href: "/dashboard/admin/pengguna", label: "Pengguna", img: "/icons/user.svg" },
    { href: "/dashboard/admin/kelas", label: "Kelas", img: "/icons/school.svg" },
    { href: "/dashboard/admin/mapel", label: "Mata Pelajaran", img: "/icons/book.svg" },
    { href: "/dashboard/admin/jadwal", label: "Jadwal", img: "/icons/calendar.svg" },
    { href: "/dashboard/admin/pengumuman", label: "Pengumuman", img: "/icons/megaphone.svg" },
    { href: "/dashboard/profil", label: "Profil", img: "/icons/user.svg" },
  ],
  GURU: [
    { href: "/dashboard/guru", label: "Ringkasan", img: "/icons/grid.svg" },
    { href: "/dashboard/guru/tugas", label: "Tugas", img: "/icons/task.svg" },
    { href: "/dashboard/guru/nilai", label: "Penilaian", img: "/icons/check.svg" },
    { href: "/dashboard/guru/siswa", label: "Siswa", img: "/icons/users.svg" },
    { href: "/dashboard/guru/jadwal", label: "Jadwal", img: "/icons/calendar.svg" },
    { href: "/dashboard/guru/pengumuman", label: "Pengumuman", img: "/icons/megaphone.svg" },
    { href: "/dashboard/profil", label: "Profil", img: "/icons/user.svg" },
  ],
  SISWA: [
    { href: "/dashboard/siswa", label: "Ringkasan", img: "/icons/grid.svg" },
    { href: "/dashboard/siswa/tugas", label: "Tugas Saya", img: "/icons/task.svg" },
    { href: "/dashboard/siswa/nilai", label: "Nilai Saya", img: "/icons/graduation.svg" },
    { href: "/dashboard/siswa/jadwal", label: "Jadwal", img: "/icons/calendar.svg" },
    { href: "/dashboard/siswa/pengumuman", label: "Pengumuman", img: "/icons/megaphone.svg" },
    { href: "/dashboard/profil", label: "Profil", img: "/icons/user.svg" },
  ],
  KEPSEK: [
    { href: "/dashboard/kepsek", label: "Ringkasan", img: "/icons/grid.svg" },
    { href: "/dashboard/kepsek/siswa", label: "Data Siswa", img: "/icons/users.svg" },
    { href: "/dashboard/kepsek/nilai", label: "Rekap Nilai", img: "/icons/chart.svg" },
    { href: "/dashboard/kepsek/jadwal", label: "Jadwal", img: "/icons/calendar.svg" },
    { href: "/dashboard/kepsek/pengumuman", label: "Pengumuman", img: "/icons/megaphone.svg" },
    { href: "/dashboard/profil", label: "Profil", img: "/icons/user.svg" },
  ],
  KURIKULUM: [
    { href: "/dashboard/kurikulum", label: "Ringkasan", img: "/icons/grid.svg" },
    { href: "/dashboard/kurikulum/kelas", label: "Kelas", img: "/icons/school.svg" },
    { href: "/dashboard/kurikulum/mapel", label: "Mata Pelajaran", img: "/icons/book.svg" },
    { href: "/dashboard/kurikulum/jadwal", label: "Jadwal", img: "/icons/calendar.svg" },
    { href: "/dashboard/kurikulum/siswa", label: "Data Siswa", img: "/icons/users.svg" },
    { href: "/dashboard/kurikulum/pengumuman", label: "Pengumuman", img: "/icons/megaphone.svg" },
    { href: "/dashboard/profil", label: "Profil", img: "/icons/user.svg" },
  ],
};

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await requireSession();
  const role = session.role;
  const base = `/dashboard/${role.toLowerCase()}`;

  return (
    <div className="flex min-h-screen bg-void">
      <aside className="hairline-top hidden w-64 shrink-0 flex-col border-r border-white/10 bg-mid/60 md:flex">
        <div className="border-b border-white/10 px-5 py-4">
          <p className="text-base font-bold text-white">LMS Syahrudin</p>
          <span
            className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${ROLE_COLOR[role]}`}
          >
            {ROLE_LABEL[role]}
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV[role].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-teal-200 transition hover:bg-brand/15 hover:text-brand-pale"
            >
              <span aria-hidden className="inline-block h-5 w-5 overflow-hidden grayscale-[0.35]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.img}
                  alt=""
                  width={20}
                  height={20}
                  className="h-full w-full object-contain"
                />
              </span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <p className="mb-2 px-1 text-xs text-soft/80">
            Masuk sebagai <span className="font-medium text-white">{session.name}</span>
          </p>
          <LogoutButton />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/10 bg-mid/60 px-5 py-3.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{session.name}</p>
            <p className="truncate text-xs text-soft/80">{session.email}</p>
          </div>
          <span
            className={`ml-3 shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${ROLE_COLOR[role]}`}
          >
            {ROLE_LABEL[role]}
          </span>
        </header>

        <nav className="flex gap-2 overflow-x-auto border-b border-white/10 bg-mid/60 px-4 py-2 md:hidden">
          {NAV[role].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-full border border-white/10 px-3 py-1 text-xs text-teal-200"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <main className="min-w-0 flex-1 p-5">
          <div className="mx-auto max-w-6xl space-y-5">
            <p className="hidden">{base}</p>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
