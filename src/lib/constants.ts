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
  OKUS: "bg-slate-800 text-slate-300 border border-slate-700",
  ADMIN: "bg-indigo-950/80 text-indigo-200 border border-indigo-800/70",
  GURU: "bg-teal-950/80 text-teal-200 border border-teal-800/70",
  SISWA: "bg-emerald-950/80 text-emerald-200 border border-emerald-800/70",
  KEPSEK: "bg-amber-950/80 text-amber-200 border border-amber-800/70",
  KURIKULUM: "bg-sky-950/80 text-sky-200 border border-sky-800/70",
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
