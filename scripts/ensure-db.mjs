/**
 * TIDAK DIPAKAI LAGI sejak migrasi ke MongoDB Atlas.
 * Script ini dulu menyiapkan database demo SQLite terbundel
 * (prisma/dev.db) saat build. Sekarang database disiapkan oleh
 * scripts/prepare-db.mjs (prisma db push + seed-if-empty ke Atlas).
 * File dipertahankan hanya sebagai arsip; jangan dijalankan.
 */
/**
 * Memastikan database demo SQLite (prisma/dev.db) punya tabel fitur
 * Materi/Asesmen dan data demonya, tanpa dependency tambahan
 * (memakai node:sqlite bawaan Node >= 22).
 *
 * Dijalankan otomatis saat `npm run build` agar file database yang
 * terbundel ke Vercel sudah lengkap. Script ini idempotent: aman
 * dijalankan berkali-kali, data yang sudah ada tidak diduplikasi.
 *
 * Pemakaian manual: node scripts/ensure-db.mjs [path-ke-file.db]
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(scriptDir, "..", "prisma", "dev.db");

if (!existsSync(dbPath)) {
  console.error(
    `[ensure-db] File database tidak ditemukan: ${dbPath}\n` +
      "Buat dulu dengan `npm run setup` (prisma db push + seed), " +
      "lalu jalankan script ini lagi.",
  );
  process.exit(1);
}

// ID unik mirip cuid (cukup untuk data demo).
function buatId() {
  const acak = Math.random().toString(36).slice(2, 10);
  const acak2 = Math.random().toString(36).slice(2, 10);
  return `c${Date.now().toString(36)}${acak}${acak2}`;
}

const db = new DatabaseSync(dbPath);
const sekarang = Date.now(); // Prisma SQLite menyimpan DateTime sebagai integer ms

try {
  db.exec("PRAGMA foreign_keys = ON;");

  // DDL mengikuti prisma/schema.prisma persis (kolom, FK, index, unique).
  db.exec(`
    CREATE TABLE IF NOT EXISTS "Materi" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "judul" TEXT NOT NULL,
        "deskripsi" TEXT NOT NULL DEFAULT '',
        "tipe" TEXT NOT NULL DEFAULT 'TEKS',
        "tautan" TEXT,
        "mapelId" TEXT NOT NULL,
        "kelasId" TEXT NOT NULL,
        "guruId" TEXT NOT NULL,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" DATETIME NOT NULL,
        CONSTRAINT "Materi_mapelId_fkey" FOREIGN KEY ("mapelId") REFERENCES "Mapel" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "Materi_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "Kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "Materi_guruId_fkey" FOREIGN KEY ("guruId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE INDEX IF NOT EXISTS "Materi_kelasId_idx" ON "Materi"("kelasId");
    CREATE INDEX IF NOT EXISTS "Materi_mapelId_idx" ON "Materi"("mapelId");
    CREATE INDEX IF NOT EXISTS "Materi_guruId_idx" ON "Materi"("guruId");

    CREATE TABLE IF NOT EXISTS "Asesmen" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "judul" TEXT NOT NULL,
        "deskripsi" TEXT NOT NULL DEFAULT '',
        "status" TEXT NOT NULL DEFAULT 'DRAFT',
        "deadline" DATETIME,
        "mapelId" TEXT NOT NULL,
        "kelasId" TEXT NOT NULL,
        "guruId" TEXT NOT NULL,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" DATETIME NOT NULL,
        CONSTRAINT "Asesmen_mapelId_fkey" FOREIGN KEY ("mapelId") REFERENCES "Mapel" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "Asesmen_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "Kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "Asesmen_guruId_fkey" FOREIGN KEY ("guruId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE INDEX IF NOT EXISTS "Asesmen_kelasId_idx" ON "Asesmen"("kelasId");
    CREATE INDEX IF NOT EXISTS "Asesmen_mapelId_idx" ON "Asesmen"("mapelId");
    CREATE INDEX IF NOT EXISTS "Asesmen_guruId_idx" ON "Asesmen"("guruId");

    CREATE TABLE IF NOT EXISTS "SoalAsesmen" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "asesmenId" TEXT NOT NULL,
        "pertanyaan" TEXT NOT NULL,
        "opsiA" TEXT NOT NULL,
        "opsiB" TEXT NOT NULL,
        "opsiC" TEXT NOT NULL,
        "opsiD" TEXT NOT NULL,
        "kunci" TEXT NOT NULL,
        "urutan" INTEGER NOT NULL DEFAULT 0,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "SoalAsesmen_asesmenId_fkey" FOREIGN KEY ("asesmenId") REFERENCES "Asesmen" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE INDEX IF NOT EXISTS "SoalAsesmen_asesmenId_idx" ON "SoalAsesmen"("asesmenId");

    CREATE TABLE IF NOT EXISTS "JawabanAsesmen" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "asesmenId" TEXT NOT NULL,
        "siswaId" TEXT NOT NULL,
        "jawaban" TEXT NOT NULL DEFAULT '{}',
        "skor" REAL NOT NULL DEFAULT 0,
        "benar" INTEGER NOT NULL DEFAULT 0,
        "totalSoal" INTEGER NOT NULL DEFAULT 0,
        "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "JawabanAsesmen_asesmenId_fkey" FOREIGN KEY ("asesmenId") REFERENCES "Asesmen" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "JawabanAsesmen_siswaId_fkey" FOREIGN KEY ("siswaId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "JawabanAsesmen_asesmenId_siswaId_key" ON "JawabanAsesmen"("asesmenId", "siswaId");
    CREATE INDEX IF NOT EXISTS "JawabanAsesmen_siswaId_idx" ON "JawabanAsesmen"("siswaId");
  `);

  const guru = db
    .prepare(`SELECT "id", "password" FROM "User" WHERE "email" = ?`)
    .get("guru@lms.sch.id");
  const mapelDdp = db
    .prepare(`SELECT "id", "kelasId" FROM "Mapel" WHERE "kode" = ?`)
    .get("DDP-XPPLG1");
  const mapelInf = db
    .prepare(`SELECT "id", "kelasId" FROM "Mapel" WHERE "kode" = ?`)
    .get("INF-XPPLG1");

  if (!guru || !mapelDdp || !mapelInf) {
    console.warn(
      "[ensure-db] Data guru/mapel demo tidak ditemukan, " +
        "tabel dibuat tetapi data demo materi/asesmen dilewati.",
    );
  } else {
    // Akun operator OKUS (password sama dengan akun demo lain:
    // hash disalin dari akun guru demo, bukan password baru).
    const okusAda = db
      .prepare(`SELECT "id" FROM "User" WHERE "email" = ?`)
      .get("okus@lms.sch.id");
    if (!okusAda) {
      db.prepare(
        `INSERT INTO "User" ("id", "email", "password", "name", "role", "phone", "isActive", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, NULL, 1, ?, ?)`,
      ).run(
        buatId(),
        "okus@lms.sch.id",
        guru.password,
        "Operator Platform",
        "OKUS",
        sekarang,
        sekarang,
      );
      console.log("[ensure-db] Akun demo OKUS dibuat.");
    }

    // Paket & sekolah demo untuk dashboard OKUS (sama seperti seed).
    const insertPaket = db.prepare(
      `INSERT OR IGNORE INTO "Paket" ("id", "nama", "harga", "maxSekolah", "maxUser", "fitur", "isActive", "createdAt")
       VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
    );
    insertPaket.run(buatId(), "Pro", 150000, 1, 1000, "Materi, Tugas, Asesmen, Laporan nilai", sekarang);
    insertPaket.run(buatId(), "Free", 0, 1, 100, "Materi, Tugas", sekarang);

    const paketPro = db
      .prepare(`SELECT "id" FROM "Paket" WHERE "nama" = ?`)
      .get("Pro");
    if (paketPro) {
      db.prepare(
        `INSERT OR IGNORE INTO "Sekolah" ("id", "nama", "npsn", "alamat", "email", "phone", "isActive", "paketId", "createdAt")
         VALUES (?, ?, NULL, NULL, ?, NULL, 1, ?, ?)`,
      ).run(buatId(), "SMK Syahrudin", "info@lms.sch.id", paketPro.id, sekarang);
    }

    const jumlahMateri = db.prepare(`SELECT COUNT(*) AS c FROM "Materi"`).get().c;
    if (jumlahMateri === 0) {
      const insertMateri = db.prepare(
        `INSERT INTO "Materi" ("id", "judul", "deskripsi", "tipe", "tautan", "mapelId", "kelasId", "guruId", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      insertMateri.run(
        buatId(),
        "Pengenalan Variabel dan Tipe Data",
        "Variabel adalah tempat menyimpan data. Di JavaScript gunakan let/const, dan kenali tipe data: string, number, boolean, null, dan undefined.",
        "TEKS",
        null,
        mapelDdp.id,
        mapelDdp.kelasId,
        guru.id,
        sekarang,
        sekarang,
      );
      insertMateri.run(
        buatId(),
        "Video: Dasar Jaringan Komputer",
        "Tonton video pengantar jaringan, lalu catat perbedaan LAN, MAN, dan WAN.",
        "VIDEO",
        "https://www.youtube.com/results?search_query=dasar+jaringan+komputer",
        mapelInf.id,
        mapelInf.kelasId,
        guru.id,
        sekarang,
        sekarang,
      );
      console.log("[ensure-db] 2 materi demo dibuat.");
    }

    const jumlahAsesmen = db.prepare(`SELECT COUNT(*) AS c FROM "Asesmen"`).get().c;
    if (jumlahAsesmen === 0) {
      const asesmenId = buatId();
      const deadline = sekarang + 7 * 24 * 60 * 60 * 1000;
      db.prepare(
        `INSERT INTO "Asesmen" ("id", "judul", "deskripsi", "status", "deadline", "mapelId", "kelasId", "guruId", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        asesmenId,
        "Kuis Bab 1: Variabel",
        "Pilih jawaban yang paling tepat. Satu kali pengerjaan.",
        "TERBIT",
        deadline,
        mapelDdp.id,
        mapelDdp.kelasId,
        guru.id,
        sekarang,
        sekarang,
      );

      const insertSoal = db.prepare(
        `INSERT INTO "SoalAsesmen" ("id", "asesmenId", "pertanyaan", "opsiA", "opsiB", "opsiC", "opsiD", "kunci", "urutan", "createdAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      const daftarSoal = [
        ["Kata kunci untuk mendeklarasikan variabel yang nilainya tidak berubah adalah...", "var", "let", "const", "function", "C", 1],
        ["Tipe data untuk nilai true/false adalah...", "string", "boolean", "number", "object", "B", 2],
        ['Hasil dari 2 + "2" di JavaScript adalah...', "4", '"22"', "NaN", "Error", "B", 3],
      ];
      for (const [pertanyaan, a, b, c, d, kunci, urutan] of daftarSoal) {
        insertSoal.run(buatId(), asesmenId, pertanyaan, a, b, c, d, kunci, urutan, sekarang);
      }
      console.log("[ensure-db] 1 asesmen demo (TERBIT, 3 soal) dibuat.");
    }
  }

  console.log(`[ensure-db] Database siap: ${dbPath}`);
} finally {
  db.close();
}
