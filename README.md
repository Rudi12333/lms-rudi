## Laragon / MySQL Setup

1. Start MySQL from the Laragon menu and create a database named `lms_syahrudin` using HeidiSQL or phpMyAdmin.

2. Set `DATABASE_URL` in `.env` to the Laragon MySQL connection string (Laragon's default MySQL `root` account has no password):

   ```env
   DATABASE_URL="mysql://root@127.0.0.1:3306/lms_syahrudin"
   ```

   If your MySQL account has a password or uses a different port, update the URL accordingly.
   Keep `AUTH_SECRET` set in `.env`; use a unique secret for each deployment.

3. Install dependencies, create the tables, and load sample data:

   ```bash
   npm install
   npm run setup
   ```

4. Start the development server with `npm run dev`.

Existing SQLite data is not migrated automatically; `npm run setup` seeds the MySQL database configured by `DATABASE_URL`.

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

Vercel cannot connect to your local Laragon database. Before deploying:

1. Create a hosted MySQL database that accepts connections from Vercel. Do not use the local Laragon URL.
2. Import this repository into Vercel and add `DATABASE_URL` (the hosted MySQL connection string) and a unique, random `AUTH_SECRET` under **Project Settings → Environment Variables**. Configure both Production and Preview, using a separate database for Preview.
3. Set `DATABASE_URL` locally to the hosted database and run `npm run db:push` once to create its tables.
4. Create the first admin from a trusted local terminal with `DATABASE_URL` still pointing at the hosted database, and set `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` (at least 12 characters). Run `npm run db:admin:create` once. Do not add these bootstrap variables to Vercel.
5. Deploy with Vercel's default Next.js build command, `npm run build`.

Do not run `npm run setup` or `npm run db:seed` against production: they insert demo accounts with a known password, and the seed script deletes existing sample records. Use a provider's pooled/serverless-compatible MySQL URL if available.

The `OKUS` role currently has a restricted placeholder dashboard; its operator features are not implemented.
