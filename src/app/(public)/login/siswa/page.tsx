import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/constants";
import { LoginSiswaPage } from "../login-siswa";

/** Halaman login khusus siswa, terpisah dari login staff. */
export default async function LoginSiswaRoute() {
  const session = await getActiveSession();
  if (session) redirect(ROLE_HOME[session.role]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-void px-4 py-10">
      <div className="aurora" aria-hidden />
      <div className="grid-lines" aria-hidden />
      <div className="relative z-10">
        <LoginSiswaPage />
      </div>
    </main>
  );
}
