import "server-only";
import { prisma } from "./prisma";

/**
 * Berkas unggahan (materi guru / pengumpulan tugas siswa) disimpan di
 * MongoDB sebagai base64. Ukuran dibatasi 2MB agar aman untuk batas
 * dokumen MongoDB dan batas body server action. Isi berkas (kolom
 * `data`) hanya boleh keluar lewat route terautentikasi
 * /api/berkas/[id]; jangan pernah select kolom itu di query daftar.
 */

export const MAKS_UKURAN_BERKAS = 2 * 1024 * 1024; // 2MB

/** Ekstensi yang diizinkan -> mime kanonis + mime alternatif yang diterima. */
const TIPE_DIIZINKAN: Record<string, { mime: string; alternatif?: string[] }> = {
  pdf: { mime: "application/pdf" },
  png: { mime: "image/png" },
  jpg: { mime: "image/jpeg" },
  jpeg: { mime: "image/jpeg" },
  gif: { mime: "image/gif" },
  webp: { mime: "image/webp" },
  doc: { mime: "application/msword" },
  docx: {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
  xls: { mime: "application/vnd.ms-excel" },
  xlsx: {
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  },
  ppt: { mime: "application/vnd.ms-powerpoint" },
  pptx: {
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  },
  txt: { mime: "text/plain" },
  zip: {
    mime: "application/zip",
    alternatif: ["application/x-zip-compressed", "application/x-zip"],
  },
};

/** Nilai atribut `accept` untuk input file di form. */
export const ACCEPT_BERKAS = Object.keys(TIPE_DIIZINKAN)
  .map((ext) => `.${ext}`)
  .join(",");

export const KETERANGAN_BERKAS =
  "Berkas opsional, maks. 2MB. Format: PDF, gambar (PNG/JPG/GIF/WebP), Word/Excel/PowerPoint, TXT, atau ZIP.";

/** Pesan kesalahan validasi berkas yang aman ditampilkan ke pengguna. */
export class BerkasTidakValid extends Error {}

/**
 * Ambil file dari FormData. Mengembalikan null bila field tidak ada,
 * bukan file, atau input file kosong (size 0, mis. tidak dipilih).
 */
export function ambilFileOpsional(formData: FormData, key = "berkas"): File | null {
  const v = formData.get(key);
  if (!(v instanceof File) || v.size === 0) return null;
  return v;
}

function ekstensiDari(nama: string): string {
  const titik = nama.lastIndexOf(".");
  return titik > 0 ? nama.slice(titik + 1).toLowerCase() : "";
}

/** Bersihkan nama file untuk disimpan/ditampilkan (tanpa path & karakter kontrol). */
export function namaBerkasAman(nama: string, ekstensi: string): string {
  const dasar = nama
    .split(/[\\/]/)
    .pop()!
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 200);
  return dasar || `berkas.${ekstensi}`;
}

/**
 * Validasi file (ukuran, ekstensi, dan mime yang dilaporkan browser),
 * lalu simpan sebagai Berkas milik `pemilikId`.
 * Melempar BerkasTidakValid dengan pesan Bahasa Indonesia bila ditolak.
 * Mengembalikan metadata saja, tidak pernah isi base64-nya.
 */
export async function simpanBerkas(file: File, pemilikId: string) {
  if (file.size === 0) {
    throw new BerkasTidakValid("Berkas kosong tidak dapat diunggah.");
  }
  if (file.size > MAKS_UKURAN_BERKAS) {
    throw new BerkasTidakValid(
      `Ukuran berkas melebihi batas maksimal 2MB (berkas Anda ${formatUkuranBerkas(file.size)}).`,
    );
  }

  const ekstensi = ekstensiDari(file.name);
  const tipe = TIPE_DIIZINKAN[ekstensi];
  if (!tipe) {
    throw new BerkasTidakValid(
      "Format berkas tidak diizinkan. Gunakan PDF, gambar (PNG/JPG/GIF/WebP), Word/Excel/PowerPoint, TXT, atau ZIP.",
    );
  }

  // Mime dari browser tidak selalu ada/andal: kosong atau generik
  // (application/octet-stream) diterima selama ekstensinya dikenal,
  // lalu mime kanonis dari ekstensi yang disimpan. Mime spesifik yang
  // tidak cocok dengan ekstensinya ditolak.
  const mimeDilaporkan = (file.type || "").split(";")[0].trim().toLowerCase();
  const mimeCocok =
    mimeDilaporkan === "" ||
    mimeDilaporkan === "application/octet-stream" ||
    mimeDilaporkan === tipe.mime ||
    (tipe.alternatif?.includes(mimeDilaporkan) ?? false);
  if (!mimeCocok) {
    throw new BerkasTidakValid(
      "Isi berkas tidak sesuai dengan ekstensinya. Periksa kembali berkas yang diunggah.",
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length === 0) {
    throw new BerkasTidakValid("Berkas kosong tidak dapat diunggah.");
  }
  if (bytes.length > MAKS_UKURAN_BERKAS) {
    throw new BerkasTidakValid("Ukuran berkas melebihi batas maksimal 2MB.");
  }

  return prisma.berkas.create({
    data: {
      nama: namaBerkasAman(file.name, ekstensi),
      mime: tipe.mime,
      ukuran: bytes.length,
      data: bytes.toString("base64"),
      pemilikId,
    },
    select: { id: true, nama: true, mime: true, ukuran: true },
  });
}

/** Hapus berkas bila ada; aman dipanggil dengan null/undefined/id yang sudah hilang. */
export async function hapusBerkas(id: string | null | undefined) {
  if (!id) return;
  await prisma.berkas.deleteMany({ where: { id } });
}

/** Format ukuran untuk UI, mis. "512 B", "120 KB", "1,5 MB". */
export function formatUkuranBerkas(ukuran: number): string {
  if (ukuran < 1024) return `${ukuran} B`;
  if (ukuran < 1024 * 1024) return `${Math.round(ukuran / 1024)} KB`;
  return `${(ukuran / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}
