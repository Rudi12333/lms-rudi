import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROLE_LABEL } from "@/lib/constants";
import { labelJenisKelamin, labelNomorInduk } from "@/lib/identitas";
import { Card } from "@/components/ui";
import { Flash, SubmitButton } from "@/components/form";
import { changePassword } from "@/app/actions";
import { pick, type SearchParams } from "@/lib/params";

export default async function ProfilPage(props: { searchParams: SearchParams }) {
  const session = await requireSession();
  const params = await props.searchParams;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      keanggotaanKelas: { include: { kelas: true } },
      _count: { select: { tugasDibuat: true, pengumpulan: true, nilaiDirimo: true } },
    },
  });

  const kelas = user?.keanggotaanKelas.map((k) => k.kelas.name).join(", ") || "-";

  return (
    <>
      <h1 className="text-xl font-bold text-white">Profil Saya</h1>
      <p className="-mt-3 text-sm text-teal-300/80">Informasi akun dan keamanan.</p>

      <Flash sukses={pick(params.sukses)} error={pick(params.error)} />

      <Card title="Informasi Akun">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-teal-300/70">Nama</dt>
            <dd className="mt-1 font-medium text-white">{user?.name ?? session.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-teal-300/70">Email</dt>
            <dd className="mt-1 text-teal-100">{user?.email ?? session.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-teal-300/70">Peran</dt>
            <dd className="mt-1 text-teal-100">{ROLE_LABEL[session.role]}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-teal-300/70">
              {labelNomorInduk(session.role)}
            </dt>
            <dd className="mt-1 text-teal-100">{user?.nomorInduk ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-teal-300/70">Jenis Kelamin</dt>
            <dd className="mt-1 text-teal-100">{labelJenisKelamin(user?.jenisKelamin)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-teal-300/70">Kelas</dt>
            <dd className="mt-1 text-teal-100">{kelas}</dd>
          </div>
          {session.role === "GURU" ? (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-teal-300/70">Tugas Dibuat</dt>
              <dd className="mt-1 text-teal-100">{user?._count.tugasDibuat ?? 0}</dd>
            </div>
          ) : null}
          {session.role === "SISWA" ? (
            <>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-teal-300/70">Pengumpulan</dt>
                <dd className="mt-1 text-teal-100">{user?._count.pengumpulan ?? 0}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-teal-300/70">Nilai Tercatat</dt>
                <dd className="mt-1 text-teal-100">{user?._count.nilaiDirimo ?? 0}</dd>
              </div>
            </>
          ) : null}
        </dl>
      </Card>

      <Card title="Ubah Password" desc="Gunakan password minimal 6 karakter.">
        <form action={changePassword} className="grid max-w-md gap-4">
          <div>
            <label htmlFor="current" className="mb-1 block text-sm font-medium text-teal-200">Password Saat Ini</label>
            <input id="current" name="current" type="password" required className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-brand-light/60 focus:ring-2 focus:ring-brand/20" />
          </div>
          <div>
            <label htmlFor="next" className="mb-1 block text-sm font-medium text-teal-200">Password Baru</label>
            <input id="next" name="next" type="password" required minLength={6} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-brand-light/60 focus:ring-2 focus:ring-brand/20" />
          </div>
          <div>
            <label htmlFor="confirm" className="mb-1 block text-sm font-medium text-teal-200">Konfirmasi Password Baru</label>
            <input id="confirm" name="confirm" type="password" required minLength={6} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-brand-light/60 focus:ring-2 focus:ring-brand/20" />
          </div>
          <div>
            <SubmitButton label="Simpan Password" />
          </div>
        </form>
      </Card>
    </>
  );
}
