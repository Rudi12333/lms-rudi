import { copyFileSync, existsSync, renameSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Database projek ini adalah SQLite (lihat prisma/schema.prisma), jadi
 * DATABASE_URL harus berawalan `file:`. Di Vercel filesystem deployment
 * bersifat read-only kecuali /tmp, sehingga file database demo yang
 * terbundel (prisma/dev.db, ikut di-trace lewat outputFileTracingIncludes
 * di next.config.ts) disalin ke /tmp lalu dipakai dari sana.
 *
 * Catatan: /tmp bersifat ephemeral. Perubahan data di production hilang
 * saat cold start / instance baru. Ini hanya cocok untuk demo tugas;
 * untuk data sungguhan gunakan database hosted (lihat README).
 */
function resolveDatabaseUrl(): string | undefined {
  const envUrl = process.env.DATABASE_URL;
  const isProduction =
    process.env.NODE_ENV === "production" || process.env.VERCEL === "1";

  if (envUrl?.startsWith("file:") && !isProduction) {
    // Dev lokal: perilaku lama, pakai DATABASE_URL apa adanya.
    return undefined;
  }

  if (envUrl && !envUrl.startsWith("file:")) {
    // Jangan pernah mencetak nilai env (bisa berisi kredensial).
    console.warn(
      "[prisma] DATABASE_URL bukan URL SQLite (tidak berawalan \"file:\"), " +
        "nilainya diabaikan dan database demo terbundel dipakai. " +
        "Perbaiki/hapus DATABASE_URL di environment deployment.",
    );
  }

  const tmpDbPath = path.join(tmpdir(), "lms-rudi.db");

  if (!existsSync(tmpDbPath)) {
    const candidates = [
      path.join(process.cwd(), "prisma", "dev.db"),
      path.join(process.cwd(), "dev.db"),
      path.resolve(__dirname, "..", "..", "prisma", "dev.db"),
      path.resolve(__dirname, "..", "..", "..", "prisma", "dev.db"),
    ];
    const bundled = candidates.find((candidate) => existsSync(candidate));

    if (bundled) {
      try {
        // Tulis ke file sementara lalu rename agar instance lain yang
        // bersamaan menyalin tidak membaca file setengah jadi.
        const stagingPath = `${tmpDbPath}.${process.pid}.tmp`;
        copyFileSync(bundled, stagingPath);
        try {
          renameSync(stagingPath, tmpDbPath);
        } catch {
          // Instance lain sudah lebih dulu menaruh file-nya; pakai itu.
          if (!existsSync(tmpDbPath)) {
            renameSync(stagingPath, tmpDbPath);
          }
        }
      } catch (err) {
        console.error(
          "[prisma] Gagal menyalin database demo terbundel ke /tmp:",
          err instanceof Error ? err.message : err,
        );
      }
    } else {
      console.error(
        "[prisma] File database demo terbundel (prisma/dev.db) tidak " +
          "ditemukan di deployment. Query akan gagal sampai file itu " +
          "ikut terbundel (outputFileTracingIncludes di next.config.ts).",
      );
    }
  }

  return `file:${tmpDbPath}`;
}

const databaseUrl = resolveDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error", "warn"],
    ...(databaseUrl
      ? { datasources: { db: { url: databaseUrl } } }
      : {}),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
