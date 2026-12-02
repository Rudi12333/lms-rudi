import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ROLE_HOME } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { LoginSiswaPage } from "../login-layouts";

/**
 * Halaman login khusus siswa. Terpisah dari peran lain agar выбор kelas
 * (tingkat + jurusan) tidak mencampurkan form login staff.
 */
export default async function LoginSiswaRoute() {
  const session = await getSession();
  if (session) redirect(ROLE_HOME[session.role]);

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

  const opsiKelas = kelas.map((k) => ({
    id: k.id,
    name: k.name,
    tingkat: k.tingkat,
    jurusan: k.jurusan ?? "",
    siswa: k.anggota.map((a) => ({ name: a.siswa.name, email: a.siswa.email })),
  }));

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
