import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { LoginSiswaPage } from "../login-layouts";

/**
 * Halaman login khusus siswa. Terpisah dari peran lain agar pilihan kelas
 * (tingkat + jurusan) tidak mencampurkan form login staff.
 */
export default async function LoginSiswaRoute() {
  const session = await getActiveSession();
  if (session) redirect(ROLE_HOME[session.role]);

  let opsiKelas: {
    id: string;
    name: string;
    tingkat: string;
    jurusan: string;
    siswa: { name: string; email: string }[];
  }[] = [];

  try {
    const kelas = await prisma.kelas.findMany({
      include: {
        anggota: {
          where: { siswa: { isActive: true } },
          include: { siswa: { select: { name: true, email: true } } },
          orderBy: { siswa: { name: "asc" } },
        },
      },
      orderBy: [{ tingkat: "asc" }, { name: "asc" }],
    });

    opsiKelas = kelas.map((k) => ({
      id: k.id,
      name: k.name,
      tingkat: k.tingkat,
      jurusan: k.jurusan ?? "",
      siswa: k.anggota.map((a) => ({ name: a.siswa.name, email: a.siswa.email })),
    }));
  } catch {
    opsiKelas = [];
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-void px-4 py-10">
      <div className="aurora" aria-hidden />
      <div className="grid-lines" aria-hidden />
      <div className="relative z-10">
        <LoginSiswaPage kelas={opsiKelas} />
      </div>
    </main>
  );
}
