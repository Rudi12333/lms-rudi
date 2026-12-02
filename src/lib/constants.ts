export const ROLES = ["OKUS", "ADMIN", "GURU", "SISWA", "KEPSEK", "KURIKULUM"] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  OKUS: "Okus",
  ADMIN: "Admin",
  GURU: "Guru",
  SISWA: "Siswa",
  KEPSEK: "Kepsek",
  KURIKULUM: "Kurikulum",
};

export const ROLE_COLOR: Record<Role, string> = {
  OKUS: "bg-fuchsia-500/20 text-fuchsia-200 ring-1 ring-fuchsia-400/30",
  ADMIN: "bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/30",
  GURU: "bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/30",
  SISWA: "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/30",
  KEPSEK: "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/30",
  KURIKULUM: "bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/30",
};

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

/** Halaman dashboard tiap role */
export const ROLE_HOME: Record<Role, string> = {
  OKUS: "/dashboard/okus",
  ADMIN: "/dashboard/admin",
  GURU: "/dashboard/guru",
  SISWA: "/dashboard/siswa",
  KEPSEK: "/dashboard/kepsek",
  KURIKULUM: "/dashboard/kurikulum",
};

export function predikat(nilai: number): string {
  if (nilai >= 90) return "A";
  if (nilai >= 80) return "B";
  if (nilai >= 70) return "C";
  if (nilai >= 60) return "D";
  return "E";
}

export const HARI = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;
