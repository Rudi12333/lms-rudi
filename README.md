# LMS Syahrudin

## Database

Projek ini memakai **SQLite** lewat Prisma (`prisma/schema.prisma`,
`provider = "sqlite"`, URL dari env `DATABASE_URL` yang harus berawalan
`file:`). File database demo `prisma/dev.db` ikut ter-commit di repo dan
berisi akun/data demo (password semua akun demo: `password123`).

### Jalan lokal

1. Salin `.env.example` menjadi `.env`. Isinya:

   ```env
   DATABASE_URL="file:./dev.db"
   AUTH_SECRET="ganti-dengan-secret-acak-yang-panjang"
   ```

   Path SQLite Prisma relatif terhadap folder `prisma/`, jadi
   `file:./dev.db` menunjuk ke `prisma/dev.db`.

2. Install dependency, buat tabel, dan isi data demo:

   ```bash
   npm install
   npm run setup
   ```

   `npm run setup` menjalankan `prisma generate`, `prisma db push`, lalu
   seed. Seed menghapus data demo lama — jangan jalankan di database yang
   berisi data sungguhan.

3. Jalankan server pengembangan: `npm run dev`, lalu buka
   http://localhost:3000.

### Di Vercel (demo)

Filesystem deployment Vercel bersifat read-only kecuali `/tmp`, jadi saat
runtime production `src/lib/prisma.ts` menyalin database demo terbundel
`prisma/dev.db` (ikut di-trace lewat `outputFileTracingIncludes` di
`next.config.ts`) ke `/tmp/lms-rudi.db` dan memakai salinan itu. Script
`scripts/ensure-db.mjs` berjalan otomatis saat `npm run build` untuk
memastikan tabel Materi/Asesmen dan data demonya ada di file yang
terbundel.

Konsekuensi penting:

- **Data bersifat ephemeral.** Perubahan di production (tugas terkumpul,
  nilai, materi baru, dll.) hilang saat cold start / instance baru.
- `DATABASE_URL` di Vercel yang tidak berawalan `file:` akan **diabaikan**
  (dengan peringatan di log, tanpa mencetak nilainya). Hapus/perbaiki env
  itu di Project Settings → Environment Variables; yang wajib ada hanya
  `AUTH_SECRET`.
- Cara ini hanya cocok untuk demo/tugas sekolah, **bukan** untuk data
  sekolah sungguhan.

### Migrasi ke database hosted (langkah lanjutan)

Untuk data yang persisten dan aman, pindah ke database hosted, misalnya
PostgreSQL (Neon/Supabase) atau MongoDB Atlas:

1. Ubah `provider` di `prisma/schema.prisma` (`postgresql` atau
   `mongodb`) dan sesuaikan model bila perlu (MongoDB butuh `@map("_id")`
   dsb.).
2. Set `DATABASE_URL` di `.env` lokal dan di Vercel ke connection string
   database hosted tersebut.
3. Jalankan `npx prisma generate` dan `npm run db:push` untuk membuat
   tabel/koleksi, lalu buat admin pertama dengan
   `npm run db:admin:create` (set `ADMIN_EMAIL`, `ADMIN_NAME`,
   `ADMIN_PASSWORD` hanya di terminal lokal, jangan di Vercel).
4. Hapus jalur salin-ke-`/tmp` di `src/lib/prisma.ts` dan
   `outputFileTracingIncludes` database di `next.config.ts`, karena
   database tidak lagi berupa file terbundel.

## Page Organization

- `src/app/(public)` contains the landing and login pages.
- `src/app/(portal)/dashboard` contains authenticated pages, grouped by role.
- Parenthesized route groups organize files without adding URL segments, so existing links such as `/login` and `/dashboard/admin` stay the same.
- API routes remain in `src/app/api`.

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

1. Import repository ini ke Vercel. Framework terdeteksi sebagai Next.js
   dan build command bawaan `npm run build` sudah menjalankan
   `scripts/ensure-db.mjs` + `prisma generate` sebelum `next build`.
2. Di **Project Settings → Environment Variables**, pastikan ada
   `AUTH_SECRET` (secret acak yang unik). `DATABASE_URL` tidak perlu
   diisi untuk mode demo terbundel; bila terisi nilai non-`file:` (mis.
   URI MongoDB lama), nilai itu diabaikan aplikasi — lebih baik dihapus.
3. Deploy. Login memakai akun demo dari `prisma/dev.db`, misalnya
   `guru@lms.sch.id` / `password123`.

Ingat keterbatasan mode demo di bagian **Database → Di Vercel** di atas:
data production ephemeral dan hilang saat cold start.

## Fitur Pengembangan

- **Materi pembelajaran** — guru menerbitkan materi teks/video/dokumen/tautan per
  mapel & kelas (`/dashboard/guru/materi`), siswa membaca dan mencari materi
  kelasnya (`/dashboard/siswa/materi`, filter judul + tipe).
- **Asesmen / kuis pilihan ganda** — guru membuat asesmen, menambah soal
  (opsi A–D + kunci), menerbitkan/mengembalikan ke draft, dan melihat hasil +
  rata-rata skor (`/dashboard/guru/asesmen`). Siswa mengerjakan satu kali dan
  skor dihitung otomatis (`/dashboard/siswa/asesmen`).
- **Dashboard operator OKUS** — statistik pengguna per role, kelola paket
  langganan & sekolah pelanggan, dan log aktivitas (`/dashboard/okus`).
  Akun demo seed: `okus@lms.sch.id` (password sama dengan akun demo lain).
- **Unduh rekap nilai CSV** — `GET /api/laporan/nilai` untuk
  ADMIN/KEPSEK/KURIKULUM (semua nilai) dan GURU (nilai yang ia berikan);
  tombol unduh ada di halaman Rekap Nilai Kepsek.

Tabel model baru (`Materi`, `Asesmen`, `SoalAsesmen`, `JawabanAsesmen`)
dibuat otomatis di database demo terbundel oleh `scripts/ensure-db.mjs`
saat `npm run build`, lengkap dengan data demo materi/asesmen/OKUS.
Untuk database lokal sendiri, jalankan `npm run setup` seperti biasa
(seed menghapus data demo lama — jangan jalankan di produksi).
