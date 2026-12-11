## MongoDB Atlas Setup

1. Create a MongoDB Atlas cluster and database user. Configure Atlas Network Access to allow connections from your development machine and deployment environment.

2. Set `MongoDB_URI` in `.env` to the Atlas connection string. Replace the placeholders with your Atlas username, password, and cluster hostname:

   ```env
   MongoDB_URI="mongodb+srv://<username>:<password>@<cluster-host>/lms_syahrudin?retryWrites=true&w=majority&appName=lms-syahrudin"
   ```

   URL-encode special characters in the username or password. Keep `AUTH_SECRET` set in `.env`; use a unique random secret for each deployment.

3. Install dependencies, create the collections and indexes, and load local demo data:

   ```bash
   npm install
   npm run setup
   ```

4. Start the development server with `npm run dev`.

The previous Laragon/MySQL data is not migrated automatically. MongoDB Atlas provides the replica set required by Prisma transactions.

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

Vercel cannot connect to a local database. Before deploying:

1. Create a MongoDB Atlas cluster and database user. Allow connections from your development machine and configure Atlas Network Access for your Vercel deployment.
2. Import this repository into Vercel and add the Atlas `MongoDB_URI` and a unique, random `AUTH_SECRET` under **Project Settings → Environment Variables**. Configure both Production and Preview, preferably with separate databases.
3. Set `MongoDB_URI` locally to the production Atlas database and run `npm run db:push` once to create its collections and indexes.
4. Create the first admin from a trusted local terminal with `MongoDB_URI` still pointing at the hosted database, and set `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` (at least 12 characters). Run `npm run db:admin:create` once. Do not add these bootstrap variables to Vercel.
5. Deploy with Vercel's default Next.js build command, `npm run build`.

Do not run `npm run setup` or `npm run db:seed` against production: they insert demo accounts with a known password, and the seed script deletes existing sample records. Existing MySQL data is not copied to Atlas automatically.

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

Setelah menarik perubahan ini, jalankan `npm install`, lalu
`npx prisma generate` dan `npm run db:push` agar model baru
(`Materi`, `Asesmen`, `SoalAsesmen`, `JawabanAsesmen`) dibuat di database,
kemudian `npm run db:seed` bila ingin data demo materi/asesmen/OKUS
(seed menghapus data demo lama — jangan jalankan di produksi).
