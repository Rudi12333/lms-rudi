import { requireSession } from "@/lib/auth";
import { ROLE_LABEL, ROLE_COLOR, type Role } from "@/lib/constants";
import LogoutButton from "./logout-button";
import { SidebarNav, MobileNav, type NavItem } from "./nav-links";

const NAV: Record<Role, NavItem[]> = {
  OKUS: [
    { href: "/dashboard/okus", label: "Ringkasan", icon: "grid" },
    { href: "/dashboard/profil", label: "Profil", icon: "user" },
  ],
  ADMIN: [
    { href: "/dashboard/admin", label: "Ringkasan", icon: "grid" },
    { href: "/dashboard/admin/pengguna", label: "Pengguna", icon: "user" },
    { href: "/dashboard/admin/import", label: "Import CSV", icon: "users" },
    { href: "/dashboard/admin/kelas", label: "Kelas", icon: "school" },
    { href: "/dashboard/admin/mapel", label: "Mata Pelajaran", icon: "book" },
    { href: "/dashboard/admin/jadwal", label: "Jadwal", icon: "calendar" },
    { href: "/dashboard/admin/pengumuman", label: "Pengumuman", icon: "megaphone" },
    { href: "/dashboard/profil", label: "Profil", icon: "user" },
  ],
  GURU: [
    { href: "/dashboard/guru", label: "Ringkasan", icon: "grid" },
    { href: "/dashboard/guru/materi", label: "Materi", icon: "book" },
    { href: "/dashboard/guru/tugas", label: "Tugas", icon: "task" },
    { href: "/dashboard/guru/asesmen", label: "Asesmen", icon: "check" },
    { href: "/dashboard/guru/nilai", label: "Penilaian", icon: "check" },
    { href: "/dashboard/guru/siswa", label: "Siswa", icon: "users" },
    { href: "/dashboard/guru/absensi", label: "Absensi", icon: "calendar" },
    { href: "/dashboard/guru/jadwal", label: "Jadwal", icon: "calendar" },
    { href: "/dashboard/guru/pengumuman", label: "Pengumuman", icon: "megaphone" },
    { href: "/dashboard/profil", label: "Profil", icon: "user" },
  ],
  SISWA: [
    { href: "/dashboard/siswa", label: "Ringkasan", icon: "grid" },
    { href: "/dashboard/siswa/materi", label: "Materi", icon: "book" },
    { href: "/dashboard/siswa/tugas", label: "Tugas Saya", icon: "task" },
    { href: "/dashboard/siswa/asesmen", label: "Asesmen", icon: "check" },
    { href: "/dashboard/siswa/nilai", label: "Nilai Saya", icon: "graduation" },
    { href: "/dashboard/siswa/absensi", label: "Absensi Saya", icon: "calendar" },
    { href: "/dashboard/siswa/jadwal", label: "Jadwal", icon: "calendar" },
    { href: "/dashboard/siswa/pengumuman", label: "Pengumuman", icon: "megaphone" },
    { href: "/dashboard/profil", label: "Profil", icon: "user" },
  ],
  KEPSEK: [
    { href: "/dashboard/kepsek", label: "Ringkasan", icon: "grid" },
    { href: "/dashboard/kepsek/siswa", label: "Data Siswa", icon: "users" },
    { href: "/dashboard/kepsek/nilai", label: "Rekap Nilai", icon: "chart" },
    { href: "/dashboard/kepsek/absensi", label: "Rekap Absensi", icon: "calendar" },
    { href: "/dashboard/kepsek/jadwal", label: "Jadwal", icon: "calendar" },
    { href: "/dashboard/kepsek/pengumuman", label: "Pengumuman", icon: "megaphone" },
    { href: "/dashboard/profil", label: "Profil", icon: "user" },
  ],
  KURIKULUM: [
    { href: "/dashboard/kurikulum", label: "Ringkasan", icon: "grid" },
    { href: "/dashboard/kurikulum/kelas", label: "Kelas", icon: "school" },
    { href: "/dashboard/kurikulum/mapel", label: "Mata Pelajaran", icon: "book" },
    { href: "/dashboard/kurikulum/jadwal", label: "Jadwal", icon: "calendar" },
    { href: "/dashboard/kurikulum/siswa", label: "Data Siswa", icon: "users" },
    { href: "/dashboard/kurikulum/pengumuman", label: "Pengumuman", icon: "megaphone" },
    { href: "/dashboard/profil", label: "Profil", icon: "user" },
  ],
};

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await requireSession();
  const role = session.role;
  const items = NAV[role];

  return (
    <div className="flex min-h-screen bg-[#0b0f14]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-[#11161d] md:flex">
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Logo Sekolah"
            className="h-9 w-9 shrink-0 rounded-lg border border-slate-700 bg-white/95 object-contain p-0.5"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-100">LMS Syahrudin</p>
            <p className="text-[11px] text-slate-400">Portal {ROLE_LABEL[role]}</p>
          </div>
        </div>

        <SidebarNav items={items} />

        <div className="border-t border-slate-800 p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-200">{session.name}</p>
              <p className="truncate text-[11px] text-slate-400">{session.email}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-800 bg-[#11161d] px-5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo"
              className="h-7 w-7 shrink-0 rounded-md bg-white/95 object-contain p-0.5 md:hidden"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-100">{session.name}</p>
              <p className="truncate text-xs text-slate-400">{session.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium ${ROLE_COLOR[role]}`}
            >
              {ROLE_LABEL[role]}
            </span>
            <div className="md:hidden">
              <LogoutButton compact />
            </div>
          </div>
        </header>

        <MobileNav items={items} />

        <main className="min-w-0 flex-1 p-5 sm:p-6">
          <div className="mx-auto max-w-6xl space-y-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
