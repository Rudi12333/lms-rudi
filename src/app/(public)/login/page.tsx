import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { LoginStaff, type AkunStaff } from "./login-layouts";

const ROLE_STAFF = ["ADMIN", "GURU", "KEPSEK", "KURIKULUM"] as const;

/**
 * Ambil satu akun asli per role staff dari database (yang paling awal
 * dibuat) untuk ditampilkan sebagai tombol cepat di halaman login.
 * Hanya nama/email/role yang diambil — password/hash tidak pernah
 * ikut keluar dari server. Bila database kosong atau tidak terhubung,
 * kembalikan daftar kosong agar halaman login tetap tampil dan
 * LoginStaff memakai daftar cadangan.
 */
async function ambilAkunStaff(): Promise<AkunStaff[]> {
  try {
    const hasil = await Promise.all(
      ROLE_STAFF.map((role) =>
        prisma.user.findFirst({
          where: { role, isActive: true },
          orderBy: { createdAt: "asc" },
          select: { name: true, email: true, role: true },
        }),
      ),
    );
    return hasil.filter((u): u is AkunStaff => u !== null);
  } catch {
    return [];
  }
}

export default async function LoginPage() {
  const session = await getActiveSession();
  if (session) redirect(ROLE_HOME[session.role]);

  const akun = await ambilAkunStaff();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-void px-4 py-10">
      <div className="aurora" aria-hidden />
      <div className="grid-lines" aria-hidden />
      <div className="relative z-10">
        <LoginStaff akun={akun} />
      </div>
    </main>
  );
}
