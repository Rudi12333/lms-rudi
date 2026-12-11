import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Database demo SQLite (prisma/dev.db) harus ikut terbundel ke
  // serverless function di Vercel; saat runtime file ini disalin ke
  // /tmp oleh src/lib/prisma.ts karena filesystem deployment read-only.
  outputFileTracingIncludes: {
    "/*": ["./prisma/dev.db"],
  },
};

export default nextConfig;
