import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge, Card } from "@/components/ui";
import { ImportForm } from "./import-form";

const CONTOH_CSV = [
  "nama,email,password,role,nisn,jenis_kelamin,kelas",
  "Budi Santoso,budi.santoso@sekolah.id,password-budi,GURU,198501012010011001,L,",
  "Siti Rahma,siti.rahma@sekolah.id,password-siti,SISWA,0091234567,P,X RPL 1",
  "Andi Wijaya,andi.wijaya@sekolah.id,password-andi,SISWA,0091234568,L,",
].join("\n");

export default async function ImportCsvPage() {
  await requireRole("ADMIN");

  const kelas = await prisma.kelas.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <h1 className="text-xl font-bold text-white">Import CSV Pengguna</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Buat banyak akun guru, siswa, admin, kepsek, dan kurikulum sekaligus dari
        satu file CSV.
      </p>

      <Card
        title="Format File"
        desc="Baris pertama adalah header. Urutan kolom bebas dan huruf besar/kecil tidak masalah."
      >
        <div className="grid gap-4 text-sm text-slate-300">
          <pre className="overflow-x-auto rounded-lg border border-slate-700 bg-[#0d1117] px-4 py-3 text-xs leading-relaxed text-slate-200">
            {CONTOH_CSV}
          </pre>

          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Kolom wajib: <code>nama</code>, <code>email</code>,{" "}
              <code>password</code>, <code>role</code>, <code>nisn</code>{" "}
              (atau <code>nip</code> untuk guru/staff), dan{" "}
              <code>jenis_kelamin</code> (L/P). Kolom <code>kelas</code>{" "}
              opsional. NISN/NIP harus unik, tidak boleh sama dengan pengguna
              lain.
            </li>
            <li>
              Nama minimal 3 karakter, password minimal 6 karakter dan akan
              disimpan ter-hash. Minta pengguna mengganti password awalnya.
            </li>
            <li>
              Role yang diterima: GURU, SISWA, ADMIN, KEPSEK, KURIKULUM. Role
              OKUS ditolak dari import demi keamanan.
            </li>
            <li>
              Kolom <code>kelas</code> hanya dipakai untuk SISWA dan harus sama
              dengan nama kelas yang sudah ada; siswa langsung dimasukkan ke
              kelas tersebut. Untuk role lain kolom ini diabaikan, dan siswa
              boleh dikosongkan bila belum masuk kelas.
            </li>
            <li>
              Email atau NISN/NIP yang sudah terdaftar atau duplikat di
              dalam file akan dilewati dan tidak menimpa data lama. Baris
              lain tetap diproses.
            </li>
            <li>Maksimal 1 MB dan 500 baris data per import.</li>
          </ul>

          <div>
            <a
              href="/api/import/template"
              download
              className="inline-flex items-center justify-center rounded-lg border border-teal-700 px-4 py-2 text-sm font-medium text-teal-200 transition hover:bg-teal-500/10"
            >
              Unduh Template CSV
            </a>
            <p className="mt-2 text-xs text-slate-400">
              Template berisi baris contoh — hapus atau ganti baris contoh
              sebelum mengimpor.
            </p>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-100">
              Nama Kelas yang Tersedia
            </h3>
            {kelas.length === 0 ? (
              <p className="text-xs text-slate-400">
                Belum ada kelas. Siswa tetap bisa diimpor dengan kolom kelas
                dikosongkan, atau buat kelas dulu di menu Kelas.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {kelas.map((k) => (
                  <Badge key={k.id}>{k.name}</Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>

      <ImportForm />
    </>
  );
}
