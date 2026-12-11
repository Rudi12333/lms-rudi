/**
 * Seed data demo HANYA bila database MongoDB masih kosong.
 *
 * Dijalankan otomatis saat build Vercel (lewat scripts/prepare-db.mjs)
 * memakai DATABASE_URL dari environment Vercel, sehingga connection
 * string Atlas tidak pernah perlu keluar dari Vercel.
 *
 * Keamanan data:
 * - DATABASE_URL bukan mongodb:// / mongodb+srv:// -> skip, exit 0.
 * - Sudah ada user di database -> skip, exit 0, tidak mengubah apa pun.
 * - Hanya database yang benar-benar kosong yang diisi data demo.
 *
 * Import PrismaClient/seedDemo dilakukan dinamis SETELAH cek env,
 * supaya jalur skip tidak membutuhkan Prisma Client yang ter-generate.
 */
export {};

async function main() {
  const url = (process.env.DATABASE_URL ?? "")
    .trim()
    .replace(/^(['"])(.*)\1$/, "$2")
    .trim();
  process.env.DATABASE_URL = url;
  if (!url.startsWith("mongodb://") && !url.startsWith("mongodb+srv://")) {
    console.warn(
      "[seed-if-empty] DATABASE_URL bukan connection string MongoDB " +
        "(mongodb:// atau mongodb+srv://); seed dilewati.",
    );
    return;
  }

  const { PrismaClient } = await import("@prisma/client");
  const { seedDemo } = await import("../prisma/seed-demo");

  const prisma = new PrismaClient();
  try {
    const jumlahUser = await prisma.user.count();
    if (jumlahUser > 0) {
      console.log(
        `[seed-if-empty] Database sudah berisi ${jumlahUser} user; ` +
          "seed dilewati, data yang ada tidak diubah.",
      );
      return;
    }

    console.log("[seed-if-empty] Database kosong; membuat data demo...");
    const akun = await seedDemo(prisma);
    console.log("[seed-if-empty] Data demo selesai dibuat. Akun demo:");
    console.table(akun);
    console.log("Password semua akun demo: password123");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("[seed-if-empty] Gagal:", e);
  process.exit(1);
});
