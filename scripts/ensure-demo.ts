/**
 * Melengkapi data demo yang belum ada di database MongoDB Atlas,
 * TANPA menghapus atau mengubah data yang sudah ada.
 *
 * Dijalankan otomatis saat build Vercel (lewat scripts/prepare-db.mjs)
 * setelah seed-if-empty, memakai DATABASE_URL dari environment Vercel,
 * sehingga connection string Atlas tidak pernah perlu keluar dari Vercel.
 *
 * Berbeda dengan seed-if-empty (yang hanya jalan bila database kosong),
 * script ini idempoten dan aman dijalankan berulang pada database yang
 * sudah berisi data lama, mis. user ber-ID cuid dari seed SQLite lama
 * yang belum punya user OKUS, Materi, Asesmen, Paket, dan Sekolah demo.
 *
 * Keamanan data:
 * - DATABASE_URL bukan mongodb:// / mongodb+srv:// -> skip, exit 0.
 * - Hanya membuat data yang koleksinya masih kosong / belum ada.
 * - Tidak pernah menghapus atau mengubah data yang sudah ada.
 *
 * Import PrismaClient/bcryptjs dilakukan dinamis SETELAH cek env,
 * supaya jalur skip tidak membutuhkan Prisma Client yang ter-generate.
 */
async function main() {
  const url = (process.env.DATABASE_URL ?? "")
    .trim()
    .replace(/^(['"])(.*)\1$/, "$2")
    .trim();
  process.env.DATABASE_URL = url;
  if (!url.startsWith("mongodb://") && !url.startsWith("mongodb+srv://")) {
    console.warn(
      "[ensure-demo] DATABASE_URL bukan connection string MongoDB " +
        "(mongodb:// atau mongodb+srv://); ensure-demo dilewati.",
    );
    return;
  }

  const { PrismaClient } = await import("@prisma/client");
  const bcrypt = (await import("bcryptjs")).default;

  const prisma = new PrismaClient();
  try {
    // (a) User OKUS demo bila belum ada user OKUS / okus@lms.sch.id.
    const okusAda = await prisma.user.findFirst({
      where: { OR: [{ role: "OKUS" }, { email: "okus@lms.sch.id" }] },
      select: { id: true },
    });
    if (okusAda) {
      console.log("[ensure-demo] User OKUS sudah ada; dilewati.");
    } else {
      const hash = await bcrypt.hash("password123", 10);
      await prisma.user.create({
        data: {
          email: "okus@lms.sch.id",
          password: hash,
          name: "Operator Platform",
          role: "OKUS",
        },
      });
      console.log("[ensure-demo] User OKUS demo dibuat (okus@lms.sch.id).");
    }

    // Guru/mapel/kelas acuan untuk materi & asesmen demo.
    const guru =
      (await prisma.user.findUnique({
        where: { email: "guru@lms.sch.id" },
        select: { id: true },
      })) ??
      (await prisma.user.findFirst({
        where: { role: "GURU" },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      }));
    const daftarMapel = await prisma.mapel.findMany({
      orderBy: { createdAt: "asc" },
      take: 2,
      select: { id: true },
    });
    const kelas = await prisma.kelas.findFirst({
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    // (b) Dua materi demo bila koleksi Materi masih kosong.
    const jumlahMateri = await prisma.materi.count();
    if (jumlahMateri > 0) {
      console.log(
        `[ensure-demo] Materi sudah ada (${jumlahMateri}); dilewati.`,
      );
    } else if (!guru || daftarMapel.length === 0 || !kelas) {
      console.log(
        "[ensure-demo] Materi kosong tetapi guru/mapel/kelas belum ada; dilewati.",
      );
    } else {
      await prisma.materi.createMany({
        data: [
          {
            judul: "Pengenalan Variabel dan Tipe Data",
            deskripsi:
              "Variabel adalah tempat menyimpan data. Di JavaScript gunakan let/const, dan kenali tipe data: string, number, boolean, null, dan undefined.",
            tipe: "TEKS",
            mapelId: daftarMapel[0].id,
            kelasId: kelas.id,
            guruId: guru.id,
          },
          {
            judul: "Video: Dasar Jaringan Komputer",
            deskripsi:
              "Tonton video pengantar jaringan, lalu catat perbedaan LAN, MAN, dan WAN.",
            tipe: "VIDEO",
            tautan:
              "https://www.youtube.com/results?search_query=dasar+jaringan+komputer",
            mapelId: (daftarMapel[1] ?? daftarMapel[0]).id,
            kelasId: kelas.id,
            guruId: guru.id,
          },
        ],
      });
      console.log("[ensure-demo] 2 materi demo dibuat.");
    }

    // (c) Asesmen demo bila koleksi Asesmen masih kosong.
    const jumlahAsesmen = await prisma.asesmen.count();
    if (jumlahAsesmen > 0) {
      console.log(
        `[ensure-demo] Asesmen sudah ada (${jumlahAsesmen}); dilewati.`,
      );
    } else if (!guru || daftarMapel.length === 0 || !kelas) {
      console.log(
        "[ensure-demo] Asesmen kosong tetapi guru/mapel/kelas belum ada; dilewati.",
      );
    } else {
      const asesmenDemo = await prisma.asesmen.create({
        data: {
          judul: "Kuis Bab 1: Variabel",
          deskripsi: "Pilih jawaban yang paling tepat. Satu kali pengerjaan.",
          status: "TERBIT",
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          mapelId: daftarMapel[0].id,
          kelasId: kelas.id,
          guruId: guru.id,
        },
      });
      await prisma.soalAsesmen.createMany({
        data: [
          {
            asesmenId: asesmenDemo.id,
            pertanyaan:
              "Kata kunci untuk mendeklarasikan variabel yang nilainya tidak berubah adalah...",
            opsiA: "var",
            opsiB: "let",
            opsiC: "const",
            opsiD: "function",
            kunci: "C",
            urutan: 1,
          },
          {
            asesmenId: asesmenDemo.id,
            pertanyaan: "Tipe data untuk nilai true/false adalah...",
            opsiA: "string",
            opsiB: "boolean",
            opsiC: "number",
            opsiD: "object",
            kunci: "B",
            urutan: 2,
          },
          {
            asesmenId: asesmenDemo.id,
            pertanyaan: 'Hasil dari 2 + "2" di JavaScript adalah...',
            opsiA: "4",
            opsiB: '"22"',
            opsiC: "NaN",
            opsiD: "Error",
            kunci: "B",
            urutan: 3,
          },
        ],
      });
      console.log("[ensure-demo] Asesmen demo + 3 soal dibuat.");
    }

    // (d) Paket Pro & Free + Sekolah demo bila koleksi Paket masih kosong.
    const jumlahPaket = await prisma.paket.count();
    if (jumlahPaket > 0) {
      console.log(
        `[ensure-demo] Paket sudah ada (${jumlahPaket}); dilewati.`,
      );
    } else {
      const paketPro = await prisma.paket.create({
        data: {
          nama: "Pro",
          harga: 150000,
          maxSekolah: 1,
          maxUser: 1000,
          fitur: "Materi, Tugas, Asesmen, Laporan nilai",
        },
      });
      await prisma.paket.create({
        data: {
          nama: "Free",
          harga: 0,
          maxSekolah: 1,
          maxUser: 100,
          fitur: "Materi, Tugas",
        },
      });
      console.log("[ensure-demo] Paket Pro & Free dibuat.");

      const sekolahAda = await prisma.sekolah.findUnique({
        where: { nama: "SMK Syahrudin" },
        select: { id: true },
      });
      if (sekolahAda) {
        console.log("[ensure-demo] Sekolah SMK Syahrudin sudah ada; dilewati.");
      } else {
        await prisma.sekolah.create({
          data: {
            nama: "SMK Syahrudin",
            email: "info@lms.sch.id",
            paketId: paketPro.id,
          },
        });
        console.log("[ensure-demo] Sekolah SMK Syahrudin dibuat.");
      }
    }

    console.log("[ensure-demo] Selesai.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("[ensure-demo] Gagal:", e);
  process.exit(1);
});
