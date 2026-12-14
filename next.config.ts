import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Upload berkas materi/pengumpulan maks. 2MB lewat server action;
      // default Next 1MB, beri ruang untuk overhead multipart.
      bodySizeLimit: "3mb",
    },
  },
};

export default nextConfig;
