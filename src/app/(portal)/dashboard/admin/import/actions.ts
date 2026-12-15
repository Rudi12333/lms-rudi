"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import {
  labelNomorInduk,
  normalisasiJenisKelamin,
  normalisasiNomorInduk,
  nomorIndukValid,
} from "@/lib/identitas";

/* ------------------------------------------------------------------ */
/*  Tipe laporan (dikembalikan ke client lewat useActionState)         */
/* ------------------------------------------------------------------ */

export type ImportBarisBerhasil = {
  baris: number;
  nama: string;
  email: string;
  role: string;
  kelas: string | null;
};

export type ImportBarisBermasalah = {
  baris: number;
  identitas: string;
  jenis: "dilewati" | "gagal";
  alasan: string;
};

export type ImportState = {
  status: "idle" | "error" | "selesai";
  pesan?: string;
  namaFile?: string;
  total: number;
  berhasil: number;
  dilewati: number;
  gagal: number;
  sukses: ImportBarisBerhasil[];
  masalah: ImportBarisBermasalah[];
};

const MAKS_UKURAN_BYTE = 1024 * 1024; // 1 MB
const MAKS_BARIS_DATA = 500;

/** Role yang boleh dibuat lewat import. OKUS sengaja dilarang demi keamanan. */
const ROLE_IMPORT = ["ADMIN", "GURU", "SISWA", "KEPSEK", "KURIKULUM"] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function stateError(pesan: string, namaFile?: string): ImportState {
  return {
    status: "error",
    pesan,
    namaFile,
    total: 0,
    berhasil: 0,
    dilewati: 0,
    gagal: 0,
    sukses: [],
    masalah: [],
  };
}

/* ------------------------------------------------------------------ */
/*  Parser CSV sederhana (tanpa dependency)                            */
/* ------------------------------------------------------------------ */

type BarisCsv = { nomor: number; sel: string[] };

/** Deteksi pemisah dari baris pertama: koma, atau titik koma (Excel lokal ID). */
function deteksiPemisah(teks: string): "," | ";" {
  const barisPertama = teks.split(/\r\n|\r|\n/, 1)[0] ?? "";
  let koma = 0;
  let titikKoma = 0;
  let dalamKutip = false;
  for (let i = 0; i < barisPertama.length; i++) {
    const c = barisPertama[i];
    if (c === '"') {
      if (dalamKutip && barisPertama[i + 1] === '"') i++;
      else dalamKutip = !dalamKutip;
    } else if (!dalamKutip && c === ",") koma++;
    else if (!dalamKutip && c === ";") titikKoma++;
  }
  return titikKoma > koma ? ";" : ",";
}

/**
 * Parse CSV: menangani BOM, CRLF/CR/LF, field berkutip ganda
 * (termasuk pemisah, kutip lolos "", dan baris baru di dalam kutip).
 * Baris kosong dilewati, nomor baris asli tetap dipertahankan.
 */
function parseCsv(teksMentah: string): BarisCsv[] {
  const teks = teksMentah.replace(/^\uFEFF/, "");
  const pemisah = deteksiPemisah(teks);

  const hasil: BarisCsv[] = [];
  let sel: string[] = [];
  let isi = "";
  let dalamKutip = false;
  let selBerkutip = false; // sel saat ini diawali tanda kutip
  let adaIsi = false; // baris saat ini punya karakter/pemisah apa pun
  let nomorBaris = 1;
  let nomorAwalBaris = 1;

  const tutupSel = () => {
    sel.push(isi);
    isi = "";
    selBerkutip = false;
  };
  const tutupBaris = () => {
    tutupSel();
    if (sel.some((s) => s.trim() !== "")) {
      hasil.push({ nomor: nomorAwalBaris, sel });
    }
    sel = [];
    adaIsi = false;
  };

  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];

    if (dalamKutip) {
      if (c === '"') {
        if (teks[i + 1] === '"') {
          isi += '"';
          i++;
        } else {
          dalamKutip = false;
        }
      } else {
        if (c === "\n") nomorBaris++;
        isi += c;
      }
      continue;
    }

    if (c === '"' && isi.trim() === "" && !selBerkutip) {
      // Awal field berkutip; buang spasi sebelum kutip pembuka.
      isi = "";
      dalamKutip = true;
      selBerkutip = true;
      adaIsi = true;
    } else if (c === pemisah) {
      tutupSel();
      adaIsi = true;
    } else if (c === "\r" || c === "\n") {
      if (c === "\r" && teks[i + 1] === "\n") i++;
      tutupBaris();
      nomorBaris++;
      nomorAwalBaris = nomorBaris;
    } else {
      isi += c;
      adaIsi = true;
    }
  }
  if (adaIsi || isi !== "" || sel.length > 0) tutupBaris();

  return hasil;
}

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */

type Kolom = "nama" | "email" | "password" | "role" | "kelas" | "nomorInduk" | "jenisKelamin";

const ALIAS_KOLOM: Record<string, Kolom> = {
  nama: "nama",
  name: "nama",
  email: "email",
  password: "password",
  role: "role",
  peran: "role",
  kelas: "kelas",
  class: "kelas",
  nisn: "nomorInduk",
  nip: "nomorInduk",
  nomor_induk: "nomorInduk",
  nomorinduk: "nomorInduk",
  jenis_kelamin: "jenisKelamin",
  jeniskelamin: "jenisKelamin",
  gender: "jenisKelamin",
};

const KOLOM_WAJIB: Kolom[] = ["nama", "email", "password", "role", "nomorInduk", "jenisKelamin"];

/* ------------------------------------------------------------------ */
/*  Server action import                                               */
/* ------------------------------------------------------------------ */

export async function importPenggunaCsv(
  _stateSebelumnya: ImportState,
  formData: FormData,
): Promise<ImportState> {
  const session = await requireRole("ADMIN");

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return stateError("Pilih file CSV yang berisi data terlebih dahulu.");
  }
  const namaFile = file.name || "import.csv";

  if (file.size > MAKS_UKURAN_BYTE) {
    return stateError(
      `Ukuran file ${(file.size / 1024 / 1024).toFixed(2)} MB melebihi batas 1 MB. Pecah file menjadi beberapa bagian.`,
      namaFile,
    );
  }
  if (file.name && !/\.csv$/i.test(file.name)) {
    return stateError(
      "File harus berformat .csv. Simpan ulang dari Excel/Sheets dengan format CSV.",
      namaFile,
    );
  }
  const tipeDiizinkan = ["", "text/csv", "text/plain", "application/vnd.ms-excel"];
  if (!tipeDiizinkan.includes(file.type)) {
    return stateError("File yang diunggah bukan file teks CSV.", namaFile);
  }

  const teks = await file.text();
  if (teks.includes("\u0000")) {
    return stateError("Isi file bukan teks CSV yang valid.", namaFile);
  }

  const barisCsv = parseCsv(teks);
  if (barisCsv.length === 0) {
    return stateError("File kosong, tidak ada baris yang bisa dibaca.", namaFile);
  }

  // --- Header ---
  const header = barisCsv[0];
  const indeksKolom = new Map<Kolom, number>();
  for (let i = 0; i < header.sel.length; i++) {
    const namaKolom = header.sel[i].trim().toLowerCase();
    const kolom = ALIAS_KOLOM[namaKolom];
    if (!kolom) continue; // kolom tak dikenal diabaikan
    if (indeksKolom.has(kolom)) {
      return stateError(
        `Header tidak valid: kolom "${kolom}" muncul lebih dari sekali.`,
        namaFile,
      );
    }
    indeksKolom.set(kolom, i);
  }
  const kolomHilang = KOLOM_WAJIB.filter((k) => !indeksKolom.has(k));
  if (kolomHilang.length > 0) {
    return stateError(
      `Header tidak valid: kolom wajib ${kolomHilang
        .map((k) => `"${k}"`)
        .join(", ")} tidak ditemukan. Baris pertama harus berisi header: nama,email,password,role,nisn,jenis_kelamin,kelas`,
      namaFile,
    );
  }

  const barisData = barisCsv.slice(1);
  if (barisData.length === 0) {
    return stateError(
      "File hanya berisi header, tidak ada baris data pengguna.",
      namaFile,
    );
  }
  if (barisData.length > MAKS_BARIS_DATA) {
    return stateError(
      `File berisi ${barisData.length} baris data, melebihi batas ${MAKS_BARIS_DATA} baris per import. Pecah file menjadi beberapa bagian.`,
      namaFile,
    );
  }

  const ambil = (baris: BarisCsv, kolom: Kolom): string => {
    const idx = indeksKolom.get(kolom);
    return idx === undefined ? "" : (baris.sel[idx] ?? "").trim();
  };

  // --- Data pembanding dari database (sekali query) ---
  const semuaEmail = barisData
    .map((b) => ambil(b, "email").toLowerCase())
    .filter((e) => EMAIL_RE.test(e));
  const semuaNomor = barisData
    .map((b) => normalisasiNomorInduk(ambil(b, "nomorInduk")))
    .filter((n) => nomorIndukValid(n));
  const [penggunaAda, semuaKelas] = await Promise.all([
    prisma.user.findMany({
      where: {
        OR: [
          { email: { in: [...new Set(semuaEmail)] } },
          { nomorInduk: { in: [...new Set(semuaNomor)] } },
        ],
      },
      select: { email: true, nomorInduk: true },
    }),
    prisma.kelas.findMany({ select: { id: true, name: true } }),
  ]);
  const emailTerdaftar = new Set(penggunaAda.map((u) => u.email.toLowerCase()));
  const nomorTerdaftar = new Set(
    penggunaAda.map((u) => u.nomorInduk).filter((n): n is string => !!n),
  );

  const kelasPersis = new Map(semuaKelas.map((k) => [k.name, k]));
  const kelasKecil = new Map<string, { id: string; name: string }[]>();
  for (const k of semuaKelas) {
    const kunci = k.name.trim().toLowerCase().replace(/\s+/g, " ");
    kelasKecil.set(kunci, [...(kelasKecil.get(kunci) ?? []), k]);
  }
  const cariKelas = (nama: string) => {
    const persis = kelasPersis.get(nama);
    if (persis) return persis;
    const kandidat =
      kelasKecil.get(nama.trim().toLowerCase().replace(/\s+/g, " ")) ?? [];
    return kandidat.length === 1 ? kandidat[0] : undefined;
  };

  // --- Proses per baris ---
  const sukses: ImportBarisBerhasil[] = [];
  const masalah: ImportBarisBermasalah[] = [];
  const emailDiFile = new Map<string, number>(); // email -> baris pertama yang valid
  const nomorDiFile = new Map<string, number>(); // nomorInduk -> baris pertama

  for (const baris of barisData) {
    const nama = ambil(baris, "nama");
    const email = ambil(baris, "email").toLowerCase();
    const password = ambil(baris, "password");
    const role = ambil(baris, "role").toUpperCase();
    const namaKelas = ambil(baris, "kelas");
    const nomorInduk = normalisasiNomorInduk(ambil(baris, "nomorInduk"));
    const jenisKelamin = normalisasiJenisKelamin(ambil(baris, "jenisKelamin"));
    const identitas = email || nama || "(tanpa nama/email)";

    const gagal = (alasan: string) =>
      masalah.push({ baris: baris.nomor, identitas, jenis: "gagal", alasan });
    const dilewati = (alasan: string) =>
      masalah.push({ baris: baris.nomor, identitas, jenis: "dilewati", alasan });

    if (nama.length < 3) {
      gagal("Nama minimal 3 karakter.");
      continue;
    }
    if (!EMAIL_RE.test(email)) {
      gagal("Format email tidak valid.");
      continue;
    }
    if (password.length < 6) {
      gagal("Password minimal 6 karakter.");
      continue;
    }
    if (role === "OKUS") {
      gagal("Role OKUS tidak boleh dibuat lewat import demi keamanan.");
      continue;
    }
    if (!(ROLE_IMPORT as readonly string[]).includes(role)) {
      gagal(
        `Role "${role || "(kosong)"}" tidak dikenal. Pilihan: ${ROLE_IMPORT.join(", ")}.`,
      );
      continue;
    }

    if (!nomorIndukValid(nomorInduk)) {
      gagal(
        `${labelNomorInduk(role)} wajib diisi (4-20 karakter huruf/angka, kolom nisn/nip).`,
      );
      continue;
    }
    if (!jenisKelamin) {
      gagal("Jenis kelamin wajib diisi L/P atau Laki-laki/Perempuan.");
      continue;
    }

    // Kelas hanya dipakai untuk SISWA; role lain kolomnya diabaikan.
    let kelas: { id: string; name: string } | undefined;
    if (role === "SISWA" && namaKelas) {
      kelas = cariKelas(namaKelas);
      if (!kelas) {
        gagal(
          `Kelas "${namaKelas}" tidak ditemukan. Buat kelasnya dulu atau kosongkan kolom kelas.`,
        );
        continue;
      }
    }

    if (emailTerdaftar.has(email)) {
      dilewati("Email sudah terdaftar, data lama tidak ditimpa.");
      continue;
    }
    const barisPertama = emailDiFile.get(email);
    if (barisPertama !== undefined) {
      dilewati(`Email duplikat dengan baris ${barisPertama} di file ini.`);
      continue;
    }
    if (nomorTerdaftar.has(nomorInduk)) {
      dilewati(
        `${labelNomorInduk(role)} ${nomorInduk} sudah terdaftar, data lama tidak ditimpa.`,
      );
      continue;
    }
    const barisNomor = nomorDiFile.get(nomorInduk);
    if (barisNomor !== undefined) {
      dilewati(
        `${labelNomorInduk(role)} duplikat dengan baris ${barisNomor} di file ini.`,
      );
      continue;
    }
    emailDiFile.set(email, baris.nomor);
    nomorDiFile.set(nomorInduk, baris.nomor);

    let userId: string | undefined;
    try {
      const user = await prisma.user.create({
        data: {
          name: nama,
          email,
          nomorInduk,
          jenisKelamin,
          password: await bcrypt.hash(password, 10),
          role,
        },
        select: { id: true },
      });
      userId = user.id;

      if (kelas) {
        await prisma.kelasSiswa.create({
          data: { kelasId: kelas.id, siswaId: user.id },
        });
      }

      sukses.push({
        baris: baris.nomor,
        nama,
        email,
        role,
        kelas: kelas?.name ?? null,
      });
    } catch (err) {
      // Jangan tinggalkan user setengah jadi bila penautan kelas gagal.
      if (userId) {
        await prisma.user.delete({ where: { id: userId } }).catch(() => undefined);
      }
      const kode = (err as { code?: string } | null)?.code;
      if (kode === "P2002" && !userId) {
        dilewati("Email sudah terdaftar, data lama tidak ditimpa.");
      } else if (userId) {
        gagal("Gagal menautkan siswa ke kelas, akun dibatalkan. Coba lagi.");
      } else {
        gagal("Gagal menyimpan ke database. Coba lagi.");
      }
    }
  }

  const dilewatiCount = masalah.filter((m) => m.jenis === "dilewati").length;
  const gagalCount = masalah.length - dilewatiCount;

  await prisma.activityLog
    .create({
      data: {
        actor: session.name,
        actorRole: "ADMIN",
        aksi: "import_csv",
        detail: `Import CSV ${namaFile.slice(0, 100)}: total ${barisData.length}, berhasil ${sukses.length}, dilewati ${dilewatiCount}, gagal ${gagalCount}`,
      },
    })
    .catch(() => undefined);

  revalidatePath("/dashboard/admin/pengguna");
  revalidatePath("/dashboard/admin/kelas");
  revalidatePath("/dashboard/admin");

  return {
    status: "selesai",
    pesan:
      sukses.length > 0
        ? `Import selesai: ${sukses.length} pengguna berhasil dibuat.`
        : "Import selesai, tidak ada pengguna baru yang dibuat. Lihat rincian di bawah.",
    namaFile,
    total: barisData.length,
    berhasil: sukses.length,
    dilewati: dilewatiCount,
    gagal: gagalCount,
    sukses,
    masalah,
  };
}
