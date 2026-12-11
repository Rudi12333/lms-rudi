# LMS Syahrudin

## Database (MongoDB Atlas)

Projek ini memakai **MongoDB Atlas** lewat Prisma
(`prisma/schema.prisma`, `provider = "mongodb"`). Connection string
dibaca dari env `DATABASE_URL` dan harus berawalan `mongodb://` atau
`mongodb+srv://`. Data bersifat **permanen** (tidak hilang saat
deployment restart), berbeda dengan mode demo SQLite terbundel yang
dipakai sebelumnya — file `prisma/dev.db` dan `scripts/ensure-db.mjs`
sudah tidak dipakai lagi dan hanya dipertahankan sebagai arsip lokal
(`dev.db` juga tidak ikut deployment, lihat `.vercelignore`).

### Menyiapkan Atlas

1. Buat cluster di [MongoDB Atlas](https://www.mongodb.com/atlas)
   (tier gratis M0 cukup untuk demo/tugas).
2. Di **Database Access**, buat database user dengan password.
3. Di **Network Access**, izinkan koneksi masuk. Build dan runtime
   Vercel memakai IP yang berubah-ubah, jadi untuk demo biasanya
   ditambahkan `0.0.0.0/0` (izinkan dari mana saja).

   > **Peringatan keamanan:** `0.0.0.0/0` membuka cluster ke internet;
   > yang melindunginya tinggal username/password database. Pakai
   > password yang panjang dan unik, jangan pakai ulang password lain,
   > dan jangan pernah commit connection string asli ke repo.
4. Ambil connection string lewat **Database → Connect → Drivers**,
   bentuknya `mongodb+srv://<username>:<password>@<cluster>/...`.
   Tambahkan nama database di path-nya, mis. `/lms_syahrudin`.

### Environment variables

Di `.env` lokal dan di Vercel (**Project Settings → Environment
Variables**, Production + Preview) set:

```env
DATABASE_URL="mongodb+srv://username:password@cluster0.example.mongodb.net/lms_syahrudin?retryWrites=true&w=majority&appName=lms-syahrudin"
AUTH_SECRET="ganti-dengan-secret-acak-yang-panjang"
```

`AUTH_SECRET` harus acak, unik per deployment, dan tidak diganti-ganti
(menggantinya membuat semua sesi login lama tidak valid).

### Cara database disiapkan (otomatis saat build)

`npm run build` menjalankan `prisma generate`, lalu
`scripts/prepare-db.mjs`, lalu `next build`. Bila `DATABASE_URL`
adalah connection string MongoDB, prepare-db menjalankan:

1. `prisma db push` — membuat collection + index di Atlas sesuai schema.
2. `scripts/seed-if-empty.ts` — mengisi data demo (akun per role,
   password semua akun demo: `password123`, kelas, mapel, tugas,
   materi, asesmen, dll.) **hanya bila database masih kosong**.
   Bila sudah ada user, seed dilewati dan data yang ada tidak diubah
   sama sekali.

Artinya deployment pertama ke Atlas kosong akan langsung terisi data
demo dan bisa login, sedangkan deployment berikutnya tidak menimpa
data. Bila `DATABASE_URL` bukan MongoDB (mis. build lokal tanpa
Atlas), langkah ini dilewati dengan peringatan agar build tidak gagal.
Bila Atlas menolak koneksi (Network Access memblokir IP build Vercel),
build akan gagal dengan pesan jelas di log deployment dan deployment
lama tetap live — perbaiki Network Access lalu deploy ulang.

### Jalan lokal

1. Salin `.env.example` menjadi `.env`, isi `DATABASE_URL` Atlas dan
   `AUTH_SECRET`.
2. `npm install`, lalu `npm run dev`, buka http://localhost:3000.
   Collection/index dan data demo dibuat oleh build pipeline di atas;
   untuk menyiapkannya manual tanpa build, jalankan
   `npm run db:push` lalu `npx tsx scripts/seed-if-empty.ts`.

### Seed ulang manual (hati-hati)

`npm run db:seed` menjalankan `prisma/seed.ts` yang **menghapus semua
data** lalu membuat ulang data demo. Hanya jalankan terhadap database
demo/lokal yang memang boleh dikosongkan — jangan terhadap Atlas
production yang berisi data sungguhan.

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

1. Import repository ini ke Vercel (framework terdeteksi Next.js,
   build command bawaan `npm run build`).
2. Di **Project Settings → Environment Variables** set `DATABASE_URL`
   (connection string Atlas) dan `AUTH_SECRET` untuk Production
   (dan Preview bila perlu, idealnya database terpisah).
3. Pastikan Atlas **Network Access** mengizinkan koneksi dari Vercel
   (untuk demo: `0.0.0.0/0`, lihat peringatan keamanan di atas).
4. Deploy. Build otomatis menjalankan `prisma db push` dan seed
   data demo bila database masih kosong, jadi setelah deployment
   pertama READY kamu bisa langsung login, mis.
   `guru@lms.sch.id` / `password123`.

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

Collection model (`Materi`, `Asesmen`, `SoalAsesmen`, `JawabanAsesmen`,
dll.) dibuat otomatis di MongoDB Atlas oleh `scripts/prepare-db.mjs`
saat `npm run build` (`prisma db push` + seed data demo hanya bila
database kosong). Lihat bagian **Database (MongoDB Atlas)** di atas.

<!-- Deployment Atlas: DATABASE_URL diatur di Vercel Environment Variables. -->
