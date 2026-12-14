"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import {
  hariIniJakarta,
  isStatusAbsensi,
  kunciAbsensi,
  tanggalValid,
} from "./absensi-lib";

const TARGET = "/dashboard/guru/absensi";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

/** Redirect kembali ke halaman absensi dengan pilihan kelas/tanggal/mapel yang sama. */
function kembali(
  pilihan: { kelasId: string; tanggal: string; mapelId: string },
  pesan: { sukses: string } | { error: string },
): never {
  const q = new URLSearchParams();
  if (pilihan.kelasId) q.set("kelasId", pilihan.kelasId);
  if (pilihan.tanggal) q.set("tanggal", pilihan.tanggal);
  if (pilihan.mapelId) q.set("mapelId", pilihan.mapelId);
  if ("sukses" in pesan) q.set("sukses", pesan.sukses);
  else q.set("error", pesan.error);
  redirect(`${TARGET}?${q.toString()}`);
}

/**
 * Simpan absensi satu kelas untuk satu tanggal (umum atau per mapel).
 * Field per siswa: `status_<siswaId>` dan `catatan_<siswaId>`.
 * Hanya siswa yang benar-benar anggota kelas yang diproses; siswaId lain
 * yang ikut terkirim diabaikan karena daftar siswa diambil dari database.
 */
export async function simpanAbsensi(formData: FormData) {
  const session = await requireRole("GURU");

  const kelasId = str(formData, "kelasId");
  const tanggal = str(formData, "tanggal");
  const mapelId = str(formData, "mapelId"); // kosong = absensi umum
  const pilihan = { kelasId, tanggal, mapelId };

  if (!kelasId) kembali(pilihan, { error: "Kelas wajib dipilih." });
  if (!tanggalValid(tanggal)) {
    kembali(pilihan, { error: "Tanggal absensi tidak valid." });
  }
  if (tanggal > hariIniJakarta()) {
    kembali(pilihan, { error: "Tanggal absensi tidak boleh di masa depan." });
  }

  // Guru hanya boleh mencatat absensi kelas yang ia ampu atau ia wali.
  const kelas = await prisma.kelas.findFirst({
    where: {
      id: kelasId,
      OR: [
        { waliKelasId: session.userId },
        { pengampu: { some: { guruId: session.userId } } },
      ],
    },
    select: { id: true, name: true },
  });
  if (!kelas) {
    kembali(pilihan, {
      error: "Anda bukan pengampu atau wali kelas tersebut.",
    });
  }

  // Mapel (bila dipilih) harus milik kelas itu dan diajar guru ini.
  if (mapelId) {
    const mapel = await prisma.mapel.findFirst({
      where: { id: mapelId, kelasId, guruId: session.userId },
      select: { id: true },
    });
    if (!mapel) {
      kembali(pilihan, {
        error: "Mata pelajaran tidak valid untuk kelas ini.",
      });
    }
  }

  const anggota = await prisma.kelasSiswa.findMany({
    where: { kelasId },
    select: { siswaId: true },
  });
  if (anggota.length === 0) {
    kembali(pilihan, { error: "Kelas ini belum memiliki siswa." });
  }

  type Entri = { siswaId: string; status: string; catatan: string | null };
  const entri: Entri[] = [];
  for (const { siswaId } of anggota) {
    const status = str(formData, `status_${siswaId}`);
    if (!status) continue; // siswa tidak ikut dikirim, lewati
    if (!isStatusAbsensi(status)) {
      kembali(pilihan, { error: "Status absensi tidak valid." });
    }
    const catatan = str(formData, `catatan_${siswaId}`).slice(0, 500);
    entri.push({ siswaId, status, catatan: catatan || null });
  }
  if (entri.length === 0) {
    kembali(pilihan, { error: "Tidak ada data absensi yang dikirim." });
  }

  for (const e of entri) {
    const kunci = kunciAbsensi(e.siswaId, kelasId, tanggal, mapelId || null);
    await prisma.absensi.upsert({
      where: { kunci },
      create: {
        siswaId: e.siswaId,
        kelasId,
        mapelId: mapelId || null,
        tanggal,
        status: e.status,
        catatan: e.catatan,
        dicatatOlehId: session.userId,
        kunci,
      },
      update: {
        status: e.status,
        catatan: e.catatan,
        dicatatOlehId: session.userId,
      },
    });
  }

  revalidatePath(TARGET);
  revalidatePath("/dashboard/siswa/absensi");
  revalidatePath("/dashboard/kepsek/absensi");
  kembali(pilihan, {
    sukses: `Absensi kelas ${kelas.name} tersimpan untuk ${entri.length} siswa.`,
  });
}
