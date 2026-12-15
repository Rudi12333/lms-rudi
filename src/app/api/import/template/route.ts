import { getActiveSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Unduh template CSV untuk import pengguna.
 * Hanya ADMIN, sama seperti halaman /dashboard/admin/import.
 */
export async function GET() {
  const session = await getActiveSession();
  if (!session) {
    return new Response("Belum login", { status: 401 });
  }
  if (session.role !== "ADMIN") {
    return new Response("Tidak diizinkan", { status: 403 });
  }

  const baris = [
    "nama,email,password,role,nisn,jenis_kelamin,kelas",
    "Budi Santoso,budi.santoso@sekolah.id,password-budi,GURU,198501012010011001,L,",
    "Siti Rahma,siti.rahma@sekolah.id,password-siti,SISWA,0091234567,P,X RPL 1",
    "Andi Wijaya,andi.wijaya@sekolah.id,password-andi,SISWA,0091234568,L,",
  ];

  // BOM agar Excel membaca UTF-8 dengan benar; parser import mengabaikannya.
  const csv = "\uFEFF" + baris.join("\r\n") + "\r\n";

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="template-import-pengguna.csv"',
      "Cache-Control": "no-store",
    },
  });
}
