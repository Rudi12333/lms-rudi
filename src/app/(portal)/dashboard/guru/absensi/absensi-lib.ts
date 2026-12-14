/**
 * Helper bersama fitur Absensi (dipakai halaman guru, siswa, dan kepsek).
 * Tanggal absensi disimpan sebagai string "YYYY-MM-DD" waktu lokal sekolah
 * (Asia/Jakarta), bukan DateTime UTC, agar tidak bergeser hari.
 */

export const STATUS_ABSENSI = ["HADIR", "IZIN", "SAKIT", "ALPA"] as const;

export type StatusAbsensi = (typeof STATUS_ABSENSI)[number];

export const STATUS_LABEL: Record<StatusAbsensi, string> = {
  HADIR: "Hadir",
  IZIN: "Izin",
  SAKIT: "Sakit",
  ALPA: "Alpa",
};

export const STATUS_BADGE_TONE: Record<
  StatusAbsensi,
  "green" | "blue" | "amber" | "red"
> = {
  HADIR: "green",
  IZIN: "blue",
  SAKIT: "amber",
  ALPA: "red",
};

export const STATUS_STAT_TONE: Record<StatusAbsensi, string> = {
  HADIR: "emerald",
  IZIN: "blue",
  SAKIT: "amber",
  ALPA: "rose",
};

export function isStatusAbsensi(value: string): value is StatusAbsensi {
  return (STATUS_ABSENSI as readonly string[]).includes(value);
}

/** Tanggal hari ini di zona Asia/Jakarta sebagai "YYYY-MM-DD". */
export function hariIniJakarta(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const ambil = (tipe: string) => parts.find((p) => p.type === tipe)?.value ?? "";
  return `${ambil("year")}-${ambil("month")}-${ambil("day")}`;
}

/** True bila string berbentuk "YYYY-MM-DD" dan merupakan tanggal kalender nyata. */
export function tanggalValid(tanggal: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return false;
  const d = new Date(`${tanggal}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === tanggal;
}

/**
 * Normalisasi parameter tanggal dari URL: pakai nilai yang diberikan bila
 * valid dan tidak di masa depan, selain itu jatuh ke hari ini (Jakarta).
 */
export function tanggalTerpilih(param: string | undefined): string {
  const hariIni = hariIniJakarta();
  if (param && tanggalValid(param) && param <= hariIni) return param;
  return hariIni;
}

/** "2026-12-12" -> "Sabtu, 12 Desember 2026". */
export function formatTanggal(tanggal: string): string {
  if (!tanggalValid(tanggal)) return tanggal;
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${tanggal}T00:00:00Z`));
}

/** Kunci unik absensi, dihitung di server: siswaId|kelasId|tanggal|mapelId-atau-"UMUM". */
export function kunciAbsensi(
  siswaId: string,
  kelasId: string,
  tanggal: string,
  mapelId: string | null,
): string {
  return `${siswaId}|${kelasId}|${tanggal}|${mapelId ?? "UMUM"}`;
}

/** Hitung jumlah per status dari daftar catatan absensi. */
export function hitungPerStatus(
  catatan: { status: string }[],
): Record<StatusAbsensi, number> {
  const hasil: Record<StatusAbsensi, number> = {
    HADIR: 0,
    IZIN: 0,
    SAKIT: 0,
    ALPA: 0,
  };
  for (const c of catatan) {
    if (isStatusAbsensi(c.status)) hasil[c.status] += 1;
  }
  return hasil;
}
