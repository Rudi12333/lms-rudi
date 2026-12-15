import type { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const PASSWORD = "password123";

/**
 * Membuat data demo lengkap (user per role, kelas, mapel, tugas,
 * pengumpulan, nilai, jadwal, pengumuman, materi, asesmen, paket,
 * sekolah, activity log) TANPA menghapus data apa pun.
 *
 * Pemanggil bertanggung jawab memastikan database kosong (lihat
 * scripts/seed-if-empty.ts) atau sudah dibersihkan (prisma/seed.ts),
 * karena data demo memakai email/nama unik yang akan bentrok bila
 * dijalankan dua kali.
 */
export async function seedDemo(prisma: PrismaClient) {
  console.log("Membuat user...");
  const hash = await bcrypt.hash(PASSWORD, 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@lms.sch.id",
      password: hash,
      name: "Admin Sekolah",
      role: "ADMIN",
      nomorInduk: "198001012005011001",
      jenisKelamin: "L",
      phone: "0812-1111-0001",
    },
  });

  const okus = await prisma.user.create({
    data: {
      email: "okus@lms.sch.id",
      password: hash,
      name: "Operator Platform",
      role: "OKUS",
      nomorInduk: "0000000001",
      jenisKelamin: "L",
    },
  });

  const kepsek = await prisma.user.create({
    data: {
      email: "kepsek@lms.sch.id",
      password: hash,
      name: "Drs. Sutomo, M.Pd",
      role: "KEPSEK",
      nomorInduk: "196505101990031001",
      jenisKelamin: "L",
      phone: "0812-1111-0002",
    },
  });

  const kurikulum = await prisma.user.create({
    data: {
      email: "kurikulum@lms.sch.id",
      password: hash,
      name: "Hj. Ratna Dewi, S.Pd",
      role: "KURIKULUM",
      nomorInduk: "197208152000122001",
      jenisKelamin: "P",
      phone: "0812-1111-0003",
    },
  });

  const guru = await prisma.user.create({
    data: {
      email: "guru@lms.sch.id",
      password: hash,
      name: "Ahmad Syahrudin, S.Pd",
      role: "GURU",
      nomorInduk: "198503102010011001",
      jenisKelamin: "L",
      phone: "0812-1111-0004",
    },
  });

  const guru2 = await prisma.user.create({
    data: {
      email: "budi@lms.sch.id",
      password: hash,
      name: "Budi Santoso, S.Pd",
      role: "GURU",
      nomorInduk: "198707202014021001",
      jenisKelamin: "L",
    },
  });

  const siswa1 = await prisma.user.create({
    data: { email: "siswa@lms.sch.id", password: hash, name: "Rizky Pratama", role: "SISWA", nomorInduk: "0091000001", jenisKelamin: "L" },
  });
  const siswa2 = await prisma.user.create({
    data: { email: "siti@lms.sch.id", password: hash, name: "Siti Nurhaliza", role: "SISWA", nomorInduk: "0091000002", jenisKelamin: "P" },
  });
  const siswa3 = await prisma.user.create({
    data: { email: "dimas@lms.sch.id", password: hash, name: "Dimas Anggara", role: "SISWA", nomorInduk: "0091000003", jenisKelamin: "L" },
  });

  const namaSiswaTambahan = [
    "Aisyah Putri", "Bayu Anggara", "Citra Lestari", "Doni Saputra", "Eka Wulandari",
    "Fajar Nugroho", "Gita Permata", "Hadi Prasetyo", "Intan Maharani", "Joko Susilo",
    "Kartika Sari", "Lukman Hakim", "Maya Indah", "Nanda Pratama", "Olivia Rahma",
    "Putra Aditya", "Qori Amelia", "Rina Safitri", "Surya Wijaya", "Tika Handayani",
    "Umar Faruq", "Vina Oktaviani", "Wahyu Hidayat", "Yusuf Maulana", "Zahra Aulia",
    "Andi Saputra", "Bela Safira", "Cahyo Ramadhan", "Dewi Lestari", "Eko Prasetyo",
    "Fitriani", "Galih Prakoso", "Hana Kamila", "Irfan Maulana", "Kevin Pratama",
    "Laila Salsabila", "Miko Aditya", "Nadia Putri", "Oki Firmansyah", "Putri Ayu",
  ];
  const siswaPerempuan = new Set([
    "Aisyah Putri", "Citra Lestari", "Eka Wulandari", "Gita Permata",
    "Intan Maharani", "Kartika Sari", "Maya Indah", "Olivia Rahma",
    "Qori Amelia", "Rina Safitri", "Tika Handayani", "Vina Oktaviani",
    "Zahra Aulia", "Bela Safira", "Dewi Lestari",
    "Fitriani", "Hana Kamila", "Laila Salsabila", "Nadia Putri",
    "Putri Ayu",
  ]);
  const siswaTambahan = [];
  for (let i = 0; i < namaSiswaTambahan.length; i++) {
    const n = String(i + 4).padStart(2, "0");
    siswaTambahan.push(
      await prisma.user.create({
        data: {
          email: `siswa${n}@lms.sch.id`,
          name: namaSiswaTambahan[i],
          password: hash,
          role: "SISWA",
          nomorInduk: `00910000${n}`,
          jenisKelamin: siswaPerempuan.has(namaSiswaTambahan[i]) ? "P" : "L",
        },
      }),
    );
  }
  const semuaSiswa = [siswa1, siswa2, siswa3, ...siswaTambahan];

  console.log("Membuat kelas...");
  const daftarKelas = [
    { name: "X PPLG 1", tingkat: "X", jurusan: "PPLG", waliKelasId: guru.id },
    { name: "X BDR 2", tingkat: "X", jurusan: "BDR", waliKelasId: guru2.id },
    { name: "XI DKV 1", tingkat: "XI", jurusan: "DKV", waliKelasId: guru.id },
    { name: "XI TJKT 1", tingkat: "XI", jurusan: "TJKT", waliKelasId: guru2.id },
    { name: "XI MPLB 1", tingkat: "XI", jurusan: "MPLB", waliKelasId: guru.id },
    { name: "XII PM 1", tingkat: "XII", jurusan: "PM", waliKelasId: guru2.id },
  ];

  const kelas: Record<string, { id: string }> = {};
  for (const k of daftarKelas) {
    kelas[k.name] = await prisma.kelas.create({
      data: { ...k, tahunAjaran: "2025/2026" },
    });
  }

  const kelasPplg = kelas["X PPLG 1"];
  const kelasBdr = kelas["X BDR 2"];
  const kelasMplb = kelas["XI MPLB 1"];

  const kelasIds = daftarKelas.map((k) => kelas[k.name].id);
  const keanggotaan = semuaSiswa.map((s, i) => ({
    kelasId: kelasIds[i % kelasIds.length],
    siswaId: s.id,
  }));
  keanggotaan[0].kelasId = kelasPplg.id;
  keanggotaan[1].kelasId = kelasBdr.id;
  keanggotaan[2].kelasId = kelasMplb.id;
  await prisma.kelasSiswa.createMany({ data: keanggotaan });

  console.log("Membuat mata pelajaran...");
  const mapel = await prisma.mapel.create({
    data: {
      kode: "DDP-XPPLG1",
      nama: "Dasar-Dasar Pemrograman",
      kelasId: kelasPplg.id,
      guruId: guru.id,
      deskripsi: "Pembelajaran dasar pemrograman untuk kelas X PPLG 1.",
    },
  });

  const mapel2 = await prisma.mapel.create({
    data: {
      kode: "INF-XPPLG1",
      nama: "Informatika",
      kelasId: kelasPplg.id,
      guruId: guru.id,
    },
  });

  const mapel3 = await prisma.mapel.create({
    data: {
      kode: "PKB-XIMPLB1",
      nama: "Perilaku Konsumen",
      kelasId: kelasMplb.id,
      guruId: guru2.id,
    },
  });

  const mapel4 = await prisma.mapel.create({
    data: {
      kode: "DG-XBDR2",
      nama: "Desain Grafis",
      kelasId: kelasBdr.id,
      guruId: guru2.id,
    },
  });

  console.log("Menentukan guru pengampu kelas...");
  for (const k of daftarKelas) {
    const mapelKelas = await prisma.mapel.findMany({
      where: { kelasId: kelas[k.name].id },
      select: { guruId: true },
    });
    const guruIds = Array.from(
      new Set(mapelKelas.map((m) => m.guruId).filter((g): g is string => !!g)),
    );
    if (guruIds.length > 0) {
      await prisma.kelasGuru.createMany({
        data: guruIds.map((guruId) => ({ kelasId: kelas[k.name].id, guruId })),
      });
    }
  }

  console.log("Membuat tugas...");
  const tugas1 = await prisma.tugas.create({
    data: {
      judul: "Latihan Variabel dan Tipe Data",
      deskripsi:
        "Kerjakan latihan 1-20 pada modul bab 2. Tulis jawaban di kertas lalu unggah foto.",
      mapelId: mapel.id,
      kelasId: kelasPplg.id,
      guruId: guru.id,
      deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
  });

  const tugas2 = await prisma.tugas.create({
    data: {
      judul: "Laporan Praktikum Jaringan",
      deskripsi: "Buat laporan praktikum Percobaan 1: Konfigurasi Jaringan LAN.",
      mapelId: mapel2.id,
      kelasId: kelasPplg.id,
      guruId: guru.id,
      deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.tugas.create({
    data: {
      judul: "Makalah Hak Konsumen",
      deskripsi:
        "Makalah minimal 3 halaman mengenai hak dan kewajiban konsumen.",
      mapelId: mapel3.id,
      kelasId: kelasMplb.id,
      guruId: guru2.id,
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  const tugasBdr = await prisma.tugas.create({
    data: {
      judul: "Poster Promosi Produk",
      deskripsi:
        "Buat desain poster promosi produk UMKM menggunakan aplikasi desain.",
      mapelId: mapel4.id,
      kelasId: kelasBdr.id,
      guruId: guru2.id,
      deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    },
  });

  console.log("Membuat pengumpulan...");
  await prisma.pengumpulan.create({
    data: {
      tugasId: tugas2.id,
      siswaId: siswa1.id,
      catatan: "Sudah saya kerjakan, mohon dicek.",
      fileName: "laporan-jaringan.pdf",
      fileUrl: "https://drive.google.com/file/d/contoh-laporan",
      nilaiTugas: 85,
      feedback: "Laporan rapi dan lengkap.",
    },
  });

  await prisma.pengumpulan.create({
    data: {
      tugasId: tugas1.id,
      siswaId: semuaSiswa[6].id,
      catatan: "Kumpulan jawaban latihan bab 2.",
      fileName: "jawaban-bab2.pdf",
      fileUrl: "https://drive.google.com/file/d/contoh-jawaban",
    },
  });

  await prisma.pengumpulan.create({
    data: {
      tugasId: tugasBdr.id,
      siswaId: siswa2.id,
      catatan: "Poster promosi sudah selesai.",
      fileName: "poster-umkm.pdf",
      fileUrl: "https://drive.google.com/file/d/contoh-poster",
    },
  });

  console.log("Membuat nilai...");
  const nilaiData = [
    {
      siswaId: siswa1.id,
      guruId: guru.id,
      mapel: "Dasar-Dasar Pemrograman",
      kelas: "X PPLG 1",
      nilai: 88,
    },
    {
      siswaId: siswa1.id,
      guruId: guru.id,
      mapel: "Informatika",
      kelas: "X PPLG 1",
      nilai: 79,
    },
    {
      siswaId: siswa2.id,
      guruId: guru2.id,
      mapel: "Desain Grafis",
      kelas: "X BDR 2",
      nilai: 92,
    },
    {
      siswaId: siswa3.id,
      guruId: guru2.id,
      mapel: "Perilaku Konsumen",
      kelas: "XI MPLB 1",
      nilai: 90,
    },
  ];

  for (const n of nilaiData) {
    const predikat =
      n.nilai >= 90
        ? "A"
        : n.nilai >= 80
          ? "B"
          : n.nilai >= 70
            ? "C"
            : n.nilai >= 60
              ? "D"
              : "E";
    await prisma.nilai.create({
      data: {
        siswaId: n.siswaId,
        guruId: n.guruId,
        mapel: n.mapel,
        kelas: n.kelas,
        semester: "Genap",
        nilaiAkhir: n.nilai,
        predikat,
      },
    });
  }

  console.log("Membuat jadwal...");
  const jadwal = [
    {
      hari: "Senin",
      m: "07:00",
      s: "08:30",
      k: kelasPplg.id,
      mapel: "Dasar-Dasar Pemrograman",
      g: guru.id,
      r: "Lab Komputer",
    },
    {
      hari: "Senin",
      m: "08:30",
      s: "10:00",
      k: kelasPplg.id,
      mapel: "Informatika",
      g: guru.id,
      r: "Lab Komputer",
    },
    {
      hari: "Selasa",
      m: "07:00",
      s: "08:30",
      k: kelasBdr.id,
      mapel: "Desain Grafis",
      g: guru2.id,
      r: "Lab DKV",
    },
    {
      hari: "Rabu",
      m: "09:15",
      s: "10:45",
      k: kelas["XI TJKT 1"].id,
      mapel: "Teknik Elektronika",
      g: guru2.id,
      r: "Lab TJKT",
    },
    {
      hari: "Kamis",
      m: "07:00",
      s: "08:30",
      k: kelasMplb.id,
      mapel: "Perilaku Konsumen",
      g: guru2.id,
      r: "R. 102",
    },
  ];

  for (const j of jadwal) {
    await prisma.jadwal.create({
      data: {
        hari: j.hari,
        jamMulai: j.m,
        jamSelesai: j.s,
        kelasId: j.k,
        mapel: j.mapel,
        guruId: j.g,
        ruangan: j.r,
      },
    });
  }

  console.log("Membuat pengumuman...");
  await prisma.pengumuman.createMany({
    data: [
      {
        judul: "Papan Pengumuman Tahun Ajaran Baru",
        isi: "Selamat datang di LMS Sekolah. Pastikan semua siswa mengecek pengumuman mingguan.",
        authorId: admin.id,
        audience: "SEMUA",
      },
      {
        judul: "Rapat Guru Koordinasi",
        isi: "Rapat koordinasi guru dilaksanakan Sabtu pukul 08:00 di ruang guru.",
        authorId: kepsek.id,
        audience: "GURU",
      },
      {
        judul: "Penyesuaian Jadwal Pelajaran",
        isi: "Mohon seluruh guru memeriksa kembali jadwal setelah perubahan semester.",
        authorId: kurikulum.id,
        audience: "GURU",
      },
    ],
  });

  console.log("Membuat materi & asesmen...");
  await prisma.materi.createMany({
    data: [
      {
        judul: "Pengenalan Variabel dan Tipe Data",
        deskripsi:
          "Variabel adalah tempat menyimpan data. Di JavaScript gunakan let/const, dan kenali tipe data: string, number, boolean, null, dan undefined.",
        tipe: "TEKS",
        mapelId: mapel.id,
        kelasId: kelasPplg.id,
        guruId: guru.id,
      },
      {
        judul: "Video: Dasar Jaringan Komputer",
        deskripsi: "Tonton video pengantar jaringan, lalu catat perbedaan LAN, MAN, dan WAN.",
        tipe: "VIDEO",
        tautan: "https://www.youtube.com/results?search_query=dasar+jaringan+komputer",
        mapelId: mapel2.id,
        kelasId: kelasPplg.id,
        guruId: guru.id,
      },
    ],
  });

  const asesmenDemo = await prisma.asesmen.create({
    data: {
      judul: "Kuis Bab 1: Variabel",
      deskripsi: "Pilih jawaban yang paling tepat. Satu kali pengerjaan.",
      status: "TERBIT",
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      mapelId: mapel.id,
      kelasId: kelasPplg.id,
      guruId: guru.id,
    },
  });
  await prisma.soalAsesmen.createMany({
    data: [
      {
        asesmenId: asesmenDemo.id,
        pertanyaan: "Kata kunci untuk mendeklarasikan variabel yang nilainya tidak berubah adalah...",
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
        pertanyaan: "Hasil dari 2 + \"2\" di JavaScript adalah...",
        opsiA: "4",
        opsiB: "\"22\"",
        opsiC: "NaN",
        opsiD: "Error",
        kunci: "B",
        urutan: 3,
      },
    ],
  });

  console.log("Membuat paket & sekolah (operator OKUS)...");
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
    data: { nama: "Free", harga: 0, maxSekolah: 1, maxUser: 100, fitur: "Materi, Tugas" },
  });
  await prisma.sekolah.create({
    data: { nama: "SMK Syahrudin", email: "info@lms.sch.id", paketId: paketPro.id },
  });
  await prisma.activityLog.create({
    data: {
      actor: okus.name,
      actorRole: "OKUS",
      aksi: "seed",
      detail: "Data demo operator platform dibuat",
    },
  });

  return [
    { role: "OKUS", email: okus.email },
    { role: "ADMIN", email: admin.email },
    { role: "GURU", email: guru.email },
    { role: "SISWA", email: siswa1.email },
    { role: "KEPSEK", email: kepsek.email },
    { role: "KURIKULUM", email: kurikulum.email },
  ];
}
