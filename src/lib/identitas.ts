/**
 * Identitas pengguna: nomor induk (NISN siswa / NIP guru & staff) dan
 * jenis kelamin. Dipakai bersama form admin dan import CSV agar aturan
 * validasinya sama persis.
 *
 * nomorInduk disimpan sebagai string agar nol di depan tidak hilang.
 * Keunikannya ditegakkan di server (cek sebelum simpan), bukan unique
 * index database — lihat catatan di prisma/schema.prisma.
 */

export const NOMOR_INDUK_RE = /^[A-Za-z0-9][A-Za-z0-9.-]{3,19}$/;

export function normalisasiNomorInduk(v: string): string {
  return v.trim().replace(/\s+/g, "");
}

export function nomorIndukValid(v: string): boolean {
  return NOMOR_INDUK_RE.test(v);
}

/** Terima L/P, laki-laki/perempuan, pria/wanita, male/female. */
export function normalisasiJenisKelamin(v: string): "L" | "P" | null {
  const s = v.trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (["l", "lakilaki", "pria", "male", "m"].includes(s)) return "L";
  if (["p", "perempuan", "wanita", "female", "f"].includes(s)) return "P";
  return null;
}

export function labelJenisKelamin(v: string | null | undefined): string {
  if (v === "L") return "Laki-laki";
  if (v === "P") return "Perempuan";
  return "-";
}

export function labelNomorInduk(role: string): string {
  return role === "SISWA" ? "NISN" : "NIP";
}
