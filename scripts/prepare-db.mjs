/**
 * Menyiapkan database MongoDB Atlas saat build (terutama di Vercel):
 *
 * 1. `prisma db push`  -> membuat collection + index sesuai schema.
 * 2. `tsx scripts/seed-if-empty.ts` -> isi data demo hanya bila kosong.
 * 3. `tsx scripts/ensure-demo.ts` -> lengkapi data demo yang belum ada
 *    (OKUS, Materi, Asesmen, Paket, Sekolah) tanpa mengubah data lama.
 *
 * Ketiganya berjalan sebagai child process yang mewarisi environment,
 * jadi DATABASE_URL (connection string Atlas) tetap berada di dalam
 * Vercel dan tidak pernah dicetak/diakses dari luar.
 *
 * Bila DATABASE_URL tidak berawalan mongodb:// atau mongodb+srv://
 * (mis. build lokal tanpa Atlas), langkah ini dilewati dengan
 * peringatan agar build tidak gagal. Bila DATABASE_URL adalah MongoDB
 * tetapi db push/seed gagal (mis. Atlas Network Access memblokir IP
 * build Vercel), build ikut gagal supaya masalahnya terlihat jelas
 * di log deployment, bukan diam-diam menghasilkan situs tanpa database.
 */
import { spawnSync } from "node:child_process";

const url = (process.env.DATABASE_URL ?? "")
  .trim()
  .replace(/^(['"])(.*)\1$/, "$2")
  .trim();
process.env.DATABASE_URL = url;

if (!url.startsWith("mongodb://") && !url.startsWith("mongodb+srv://")) {
  console.warn(
    "[prepare-db] DATABASE_URL bukan connection string MongoDB " +
      "(mongodb:// atau mongodb+srv://); db push + seed dilewati. " +
      "Set DATABASE_URL ke URI Atlas agar database disiapkan saat build.",
  );
  process.exit(0);
}

function run(label, args) {
  console.log(`[prepare-db] ${label}: npx ${args.join(" ")}`);
  const result = spawnSync("npx", args, {
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32",
  });
  if (result.error) {
    console.error(`[prepare-db] ${label} gagal dijalankan:`, result.error);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(
      `[prepare-db] ${label} gagal (exit ${result.status}). ` +
        "Periksa DATABASE_URL dan Atlas Network Access " +
        "(IP build Vercel harus diizinkan; untuk demo biasanya 0.0.0.0/0).",
    );
    process.exit(result.status ?? 1);
  }
}

run("Membuat collection + index di Atlas", ["prisma", "db", "push"]);
run("Seed data demo bila database kosong", [
  "tsx",
  "scripts/seed-if-empty.ts",
]);
run("Lengkapi data demo yang belum ada", [
  "tsx",
  "scripts/ensure-demo.ts",
]);
console.log("[prepare-db] Database Atlas siap.");
