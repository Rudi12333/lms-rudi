import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Database: MongoDB Atlas, connection string dari env DATABASE_URL
// (mongodb+srv://...). Lihat bagian Database di README.
// Nilai env kadang ter-paste dengan spasi/tanda kutip di sekelilingnya
// (mis. di dashboard Vercel); bersihkan agar Prisma tidak menolak URL-nya.
const databaseUrl = (process.env.DATABASE_URL ?? "")
  .trim()
  .replace(/^(['"])(.*)\1$/, "$2")
  .trim();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error", "warn"],
    ...(databaseUrl
      ? { datasources: { db: { url: databaseUrl } } }
      : {}),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
