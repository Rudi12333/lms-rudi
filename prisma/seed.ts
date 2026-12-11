import { PrismaClient } from "@prisma/client";
import { seedDemo } from "./seed-demo";

const prisma = new PrismaClient();

/**
 * Seed manual untuk pemakaian lokal: MENGHAPUS semua data lalu membuat
 * ulang data demo. Jangan jalankan terhadap database berisi data
 * sungguhan (termasuk Atlas production). Untuk production, build
 * Vercel memakai scripts/seed-if-empty.ts yang hanya seed bila kosong.
 */
async function main() {
  console.log("Membersihkan data lama...");
  await prisma.jawabanAsesmen.deleteMany();
  await prisma.soalAsesmen.deleteMany();
  await prisma.asesmen.deleteMany();
  await prisma.materi.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.sekolah.deleteMany();
  await prisma.paket.deleteMany();
  await prisma.pengumuman.deleteMany();
  await prisma.jadwal.deleteMany();
  await prisma.nilai.deleteMany();
  await prisma.pengumpulan.deleteMany();
  await prisma.tugas.deleteMany();
  await prisma.mapel.deleteMany();
  await prisma.kelasGuru.deleteMany();
  await prisma.kelasSiswa.deleteMany();
  await prisma.kelas.deleteMany();
  await prisma.user.deleteMany();

  const akun = await seedDemo(prisma);

  console.log("\n=== SEED SELESAI ===");
  console.log("Password semua akun: password123\n");
  console.table(akun);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
