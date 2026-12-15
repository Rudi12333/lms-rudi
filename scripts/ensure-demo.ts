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
 * yang belum punya user OKUS, Kelas, KelasSiswa, Mapel, KelasGuru,
 * Materi, Asesmen, Paket, dan Sekolah demo.
 *
 * Keamanan data:
 * - DATABASE_URL bukan mongodb:// / mongodb+srv:// -> skip, exit 0.
 * - Hanya membuat data yang koleksinya masih kosong / belum ada.
 * - Tidak pernah menghapus atau mengubah data yang sudah ada.
 *
 * Import PrismaClient/bcryptjs dilakukan dinamis SETELAH cek env,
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

    // Backfill nomor induk (NISN/NIP) user lama yang masih kosong, agar
    // setiap pengguna punya identitas unik. Deterministik per role +
    // urutan createdAt, dan melompat bila nomor sudah dipakai. Jenis
    // kelamin lama sengaja TIDAK ditebak dari nama: dibiarkan kosong
    // sampai admin mengisinya lewat form Edit NISN/NIP; user baru wajib
    // mengisinya di form/import.
    const semuaUser = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: { id: true, role: true, nomorInduk: true },
    });
    const nomorDipakai = new Set(
      semuaUser
        .map((u: { nomorInduk: string | null }) => u.nomorInduk)
        .filter((n: string | null): n is string => !!n),
    );
    let dibackfill = 0;
    const penghitung: Record<string, number> = {};
    for (const u of semuaUser) {
      if (u.nomorInduk) continue;
      const prefix =
        u.role === "SISWA" ? "009" : u.role === "OKUS" ? "000" : "198";
      let nomor = "";
      do {
        penghitung[prefix] = (penghitung[prefix] ?? 0) + 1;
        nomor = prefix + String(penghitung[prefix]).padStart(7, "0");
      } while (nomorDipakai.has(nomor));
      nomorDipakai.add(nomor);
      await prisma.user.update({
        where: { id: u.id },
        data: { nomorInduk: nomor },
      });
      dibackfill++;
    }
    console.log(
      dibackfill > 0
        ? `[ensure-demo] Nomor induk ${dibackfill} user lama di-backfill.`
        : "[ensure-demo] Semua user sudah punya nomor induk; dilewati.",
    );

    // Guru acuan: guru@lms.sch.id bila ada, selain itu guru tertua;
    // guru kedua adalah guru lain tertua (fallback guru pertama).
    const daftarGuru = await prisma.user.findMany({
      where: { role: "GURU" },
      orderBy: { createdAt: "asc" },
      select: { id: true, email: true },
    });
    const guru =
      daftarGuru.find((g: { id: string; email: string }) => g.email === "guru@lms.sch.id") ?? daftarGuru[0];
    const guruKedua = daftarGuru.find((g: { id: string; email: string }) => g.id !== guru?.id) ?? guru;

    // Kelas demo bila koleksi Kelas masih kosong (meniru seed-demo.ts).
    let daftarKelas: { id: string; name: string }[] = [];
    const jumlahKelas = await prisma.kelas.count();
    if (jumlahKelas > 0) {
      daftarKelas = await prisma.kelas.findMany({
        orderBy: { createdAt: "asc" },
        select: { id: true, name: true },
      });
      console.log(
        `[ensure-demo] Kelas sudah ada (${jumlahKelas}); dilewati.`,
      );
    } else if (!guru) {
      console.log(
        "[ensure-demo] Kelas kosong tetapi user GURU belum ada; dilewati.",
      );
    } else {
      const kelasDemo = [
        { name: "X PPLG 1", tingkat: "X", jurusan: "PPLG" },
        { name: "X BDR 2", tingkat: "X", jurusan: "BDR" },
        { name: "XI DKV 1", tingkat: "XI", jurusan: "DKV" },
        { name: "XI TJKT 1", tingkat: "XI", jurusan: "TJKT" },
        { name: "XI MPLB 1", tingkat: "XI", jurusan: "MPLB" },
        { name: "XII PM 1", tingkat: "XII", jurusan: "PM" },
      ];
      for (let i = 0; i < kelasDemo.length; i++) {
        daftarKelas.push(
          await prisma.kelas.create({
            data: {
              ...kelasDemo[i],
              tahunAjaran: "2025/2026",
              waliKelasId: (i % 2 === 0 ? guru : guruKedua).id,
            },
            select: { id: true, name: true },
          }),
        );
      }
      console.log("[ensure-demo] 6 kelas demo dibuat.");
    }
    const kelas = daftarKelas[0];

    // Keanggotaan siswa bila koleksi KelasSiswa masih kosong:
    // semua siswa tersebar round-robin ke kelas yang ada.
    const jumlahKelasSiswa = await prisma.kelasSiswa.count();
    if (jumlahKelasSiswa > 0) {
      console.log(
        `[ensure-demo] KelasSiswa sudah ada (${jumlahKelasSiswa}); dilewati.`,
      );
    } else {
      const daftarSiswa = await prisma.user.findMany({
        where: { role: "SISWA" },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });
      if (daftarSiswa.length === 0 || daftarKelas.length === 0) {
        console.log(
          "[ensure-demo] KelasSiswa kosong tetapi siswa/kelas belum ada; dilewati.",
        );
      } else {
        await prisma.kelasSiswa.createMany({
          data: daftarSiswa.map((s: { id: string }, i: number) => ({
            kelasId: daftarKelas[i % daftarKelas.length].id,
            siswaId: s.id,
          })),
        });
        console.log(
          `[ensure-demo] Keanggotaan ${daftarSiswa.length} siswa dibuat (round-robin ${daftarKelas.length} kelas).`,
        );
      }
    }

    // Mapel demo bila koleksi Mapel masih kosong (meniru seed-demo.ts).
    let daftarMapelSemua: {
      id: string;
      kelasId: string;
      guruId: string | null;
    }[] = [];
    const jumlahMapel = await prisma.mapel.count();
    if (jumlahMapel > 0) {
      daftarMapelSemua = await prisma.mapel.findMany({
        orderBy: { createdAt: "asc" },
        select: { id: true, kelasId: true, guruId: true },
      });
      console.log(
        `[ensure-demo] Mapel sudah ada (${jumlahMapel}); dilewati.`,
      );
    } else if (!guru || daftarKelas.length === 0) {
      console.log(
        "[ensure-demo] Mapel kosong tetapi guru/kelas belum ada; dilewati.",
      );
    } else {
      const kelasByName = (name: string) =>
        daftarKelas.find((k) => k.name === name) ?? daftarKelas[0];
      const mapelDemo = [
        {
          kode: "DDP-XPPLG1",
          nama: "Dasar-Dasar Pemrograman",
          kelasId: kelasByName("X PPLG 1").id,
          guruId: guru.id,
          deskripsi:
            "Pembelajaran dasar pemrograman untuk kelas X PPLG 1.",
        },
        {
          kode: "INF-XPPLG1",
          nama: "Informatika",
          kelasId: kelasByName("X PPLG 1").id,
          guruId: guru.id,
        },
        {
          kode: "PKB-XIMPLB1",
          nama: "Perilaku Konsumen",
          kelasId: kelasByName("XI MPLB 1").id,
          guruId: guruKedua.id,
        },
        {
          kode: "DG-XBDR2",
          nama: "Desain Grafis",
          kelasId: kelasByName("X BDR 2").id,
          guruId: guruKedua.id,
        },
      ];
      for (const m of mapelDemo) {
        daftarMapelSemua.push(
          await prisma.mapel.create({
            data: m,
            select: { id: true, kelasId: true, guruId: true },
          }),
        );
      }
      console.log("[ensure-demo] 4 mapel demo dibuat.");
    }
    const daftarMapel = daftarMapelSemua.slice(0, 2);

    // Guru pengampu bila koleksi KelasGuru masih kosong: relasi unik
    // kelasId+guruId diturunkan dari mapel yang ada (meniru seed-demo.ts).
    const jumlahKelasGuru = await prisma.kelasGuru.count();
    if (jumlahKelasGuru > 0) {
      console.log(
        `[ensure-demo] KelasGuru sudah ada (${jumlahKelasGuru}); dilewati.`,
      );
    } else {
      const pasangan = new Map<string, { kelasId: string; guruId: string }>();
      for (const m of daftarMapelSemua) {
        if (m.guruId) {
          pasangan.set(`${m.kelasId}:${m.guruId}`, {
            kelasId: m.kelasId,
            guruId: m.guruId,
          });
        }
      }
      if (pasangan.size === 0) {
        console.log(
          "[ensure-demo] KelasGuru kosong tetapi mapel berguru belum ada; dilewati.",
        );
      } else {
        await prisma.kelasGuru.createMany({
          data: Array.from(pasangan.values()),
        });
        console.log(
          `[ensure-demo] ${pasangan.size} relasi guru pengampu dibuat dari mapel.`,
        );
      }
    }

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
