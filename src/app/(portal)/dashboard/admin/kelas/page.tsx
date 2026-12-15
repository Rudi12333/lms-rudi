import type { Prisma } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, Badge, EmptyState } from "@/components/ui";
import { Flash, FormField, FormSelect, SubmitButton } from "@/components/form";
import { CheckboxUserList, SectionTitle, type UserOpsi } from "@/components/form-user";
import { pick, type SearchParams } from "@/lib/params";
import { HARI } from "@/lib/constants";
import { createKelas } from "@/app/actions";
import { deleteKelas, setAnggotaKelas, setGuruKelas, updateKelasInfo } from "./actions";

type KelasItem = Prisma.KelasGetPayload<{
  include: {
    waliKelas: true;
    anggota: { include: { siswa: true } };
    pengampu: { include: { guru: true } };
    mapel: true;
    _count: { select: { jadwal: true; tugas: true } };
  };
}>;

export default async function AdminKelasPage(props: { searchParams: SearchParams }) {
  await requireRole("ADMIN");
  const params = await props.searchParams;
  const kelasTerpilih = pick(params.kelas);

  const kelas = await prisma.kelas.findMany({
    include: {
      waliKelas: true,
      anggota: { include: { siswa: true } },
      pengampu: { include: { guru: true } },
      mapel: true,
      _count: { select: { jadwal: true, tugas: true } },
    },
    orderBy: { name: "asc" },
  });

  const siswa = await prisma.user.findMany({
    where: { role: "SISWA" },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      keanggotaanKelas: {
        select: { kelas: { select: { name: true, tahunAjaran: true } } },
      },
    },
    orderBy: { name: "asc" },
  });

  const guru = await prisma.user.findMany({
    where: { role: "GURU" },
    select: { id: true, name: true, email: true, isActive: true },
    orderBy: { name: "asc" },
  });

  // Nama kelas yang sudah dipakai tiap siswa, untuk menandai bentrok antar kelas.
  const kelasOfSiswa = new Map<string, string[]>();
  for (const s of siswa) {
    kelasOfSiswa.set(
      s.id,
      s.keanggotaanKelas.map((a) => a.kelas.name),
    );
  }

  const guruOptions: UserOpsi[] = guru.map((g) => ({
    id: g.id,
    name: g.name,
    email: g.email,
    isActive: g.isActive,
  }));

  const totalSiswa = kelas.reduce((n, k) => n + k.anggota.length, 0);
  const totalGuru = new Set(kelas.flatMap((k) => k.pengampu.map((p) => p.guruId))).size;

  return (
    <>
      <h1 className="text-xl font-bold text-white">Data Kelas</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Atur anggota siswa dan guru pengampu setiap kelas langsung dari sini. Perubahan
        berlaku untuk seluruh dashboard.
      </p>

      <Flash sukses={pick(params.sukses)} error={pick(params.error)} />

      <Card title="Tambah Kelas">
        <form action={createKelas} className="grid gap-4 sm:grid-cols-2">
          <FormField label="Nama Kelas" name="name" placeholder="Contoh: X PPLG 1" />
          <FormField label="Tingkat" name="tingkat" placeholder="Contoh: X" />
          <FormField label="Jurusan" name="jurusan" required={false} placeholder="Contoh: PPLG" />
          <FormField label="Tahun Ajaran" name="tahunAjaran" placeholder="Contoh: 2025/2026" />
          <FormSelect
            label="Wali Kelas"
            name="waliKelasId"
            required={false}
            options={[
              { value: "", label: "Belum ditentukan" },
              ...guruOptions.map((g) => ({ value: g.id, label: g.name })),
            ]}
          />
          <div className="sm:col-span-2">
            <SubmitButton label="Simpan Kelas" />
          </div>
        </form>
      </Card>

      {kelas.length === 0 ? (
        <EmptyState message="Belum ada kelas. Buat kelas terlebih dahulu lewat form Tambah Kelas di atas." />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border-white/10 bg-mid/60 px-4 py-3 shadow-sm">
              <p className="text-xs text-teal-300/80">Total kelas</p>
              <p className="text-2xl font-bold text-white">{kelas.length}</p>
            </div>
            <div className="rounded-xl border-white/10 bg-mid/60 px-4 py-3 shadow-sm">
              <p className="text-xs text-teal-300/80">Siswa terdaftar</p>
              <p className="text-2xl font-bold text-white">{totalSiswa}</p>
            </div>
            <div className="rounded-xl border-white/10 bg-mid/60 px-4 py-3 shadow-sm">
              <p className="text-xs text-teal-300/80">Guru mengajar</p>
              <p className="text-2xl font-bold text-white">{totalGuru}</p>
            </div>
          </div>

          {kelas.map((k) => (
            <KelasPanel
              key={k.id}
              k={k}
              defaultOpen={kelasTerpilih === k.id}
              siswa={siswa.map((s) => {
                const lain = (kelasOfSiswa.get(s.id) ?? []).filter((n) => n !== k.name);
                return {
                  id: s.id,
                  name: s.name,
                  email: s.email,
                  isActive: s.isActive,
                  kelasLain: lain[0],
                };
              })}
              guruOptions={guruOptions}
            />
          ))}
        </>
      )}

      <Card title="Referensi Hari">
        <div className="flex flex-wrap gap-2">
          {HARI.map((h) => (
            <Badge key={h} tone="slate">
              {h}
            </Badge>
          ))}
        </div>
      </Card>
    </>
  );
}

function KelasPanel({
  k,
  defaultOpen,
  siswa,
  guruOptions,
}: {
  k: KelasItem;
  defaultOpen: boolean;
  siswa: UserOpsi[];
  guruOptions: UserOpsi[];
}) {
  const anggotaTerpilih = new Set(k.anggota.map((a) => a.siswaId));
  const guruTerpilih = new Set(k.pengampu.map((p) => p.guruId));

  return (
    <Card>
      <details open={defaultOpen}>
        <summary className="cursor-pointer list-none">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">{k.name}</p>
              <p className="mt-0.5 text-xs text-teal-300/80">
                Tingkat {k.tingkat} &bull; Jurusan {k.jurusan ?? "-"} &bull; TA {k.tahunAjaran} • Wali:{" "}
                {k.waliKelas?.name ?? "belum ditentukan"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="blue">{k.anggota.length} siswa</Badge>
              <Badge tone="green">{k.pengampu.length} guru</Badge>
              <Badge tone="amber">{k.mapel.length} mapel</Badge>
              <Badge tone="slate">{k._count.jadwal} sesi</Badge>
              <Badge tone="slate">{k._count.tugas} tugas</Badge>
              <span className="rounded-md bg-white/10 px-2 py-1 text-xs font-medium text-teal-200">
                Pengaturan kelas
              </span>
            </div>
          </div>
        </summary>

        <div className="mt-4 space-y-6 border-t border-white/10 pt-4">
          <form action={updateKelasInfo} className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="kelasId" value={k.id} />
            <FormField label="Nama Kelas" name="name" defaultValue={k.name} />
            <FormField label="Tingkat" name="tingkat" defaultValue={k.tingkat} />
            <FormField
              label="Jurusan"
              name="jurusan"
              required={false}
              defaultValue={k.jurusan ?? ""}
              placeholder="Contoh: PPLG"
            />
            <FormField
              label="Tahun Ajaran"
              name="tahunAjaran"
              defaultValue={k.tahunAjaran}
            />
            <FormSelect
              label="Wali Kelas"
              name="waliKelasId"
              required={false}
              defaultValue={k.waliKelasId ?? ""}
              options={[
                { value: "", label: "Belum ditentukan" },
                ...guruOptions.map((g) => ({ value: g.id, label: g.name })),
              ]}
            />
            <div className="sm:col-span-2">
              <SubmitButton label="Simpan Data Kelas" />
            </div>
          </form>

          <div className="space-y-2">
            <SectionTitle>Siswa anggota kelas</SectionTitle>
            <p className="text-xs text-teal-300/80">
              Centang siswa yang ingin masuk ke kelas ini. Siswa yang sudah ada di kelas lain
              ditandai kuning dan akan ditolak sistem saat disimpan.
            </p>
            <form action={setAnggotaKelas} className="space-y-3">
              <input type="hidden" name="kelasId" value={k.id} />
              <CheckboxUserList
                name="siswaIds"
                options={siswa}
                selected={anggotaTerpilih}
                kosong="Belum ada akun siswa. Tambahkan pengguna di menu Pengguna."
              />
              <div className="flex flex-wrap items-center gap-2">
                <SubmitButton label="Simpan Anggota Siswa" />
                <span className="text-xs text-teal-300/80">
                  {k.anggota.length} siswa terpilih
                </span>
              </div>
            </form>
          </div>

          <div className="space-y-2">
            <SectionTitle>Guru yang mengajar di kelas ini</SectionTitle>
            <p className="text-xs text-teal-300/80">
              Daftar ini tidak mengubah pengampu mata pelajaran. Pengampu mapel diatur di
              menu Kurikulum → Mata Pelajaran.
            </p>
            <form action={setGuruKelas} className="space-y-3">
              <input type="hidden" name="kelasId" value={k.id} />
              <CheckboxUserList
                name="guruIds"
                options={guruOptions}
                selected={guruTerpilih}
                kosong="Belum ada akun guru. Tambahkan pengguna di menu Pengguna."
              />
              <div className="flex flex-wrap items-center gap-2">
                <SubmitButton label="Simpan Guru Pengampu" />
                <span className="text-xs text-teal-300/80">
                  {k.pengampu.length} guru terpilih
                </span>
              </div>
            </form>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-white/5 px-3 py-2 text-xs text-teal-200">
              <p className="mb-1 font-semibold text-teal-100">Anggota saat ini</p>
              {k.anggota.length === 0 ? (
                <p>Belum ada siswa.</p>
              ) : (
                <ul className="space-y-0.5">
                  {k.anggota.map((a) => (
                    <li key={a.id}>
                      {a.siswa.name}
                      {a.siswa.isActive ? "" : " (nonaktif)"}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-lg bg-white/5 px-3 py-2 text-xs text-teal-200">
              <p className="mb-1 font-semibold text-teal-100">Guru pengampu saat ini</p>
              {k.pengampu.length === 0 ? (
                <p>Belum ada guru.</p>
              ) : (
                <ul className="space-y-0.5">
                  {k.pengampu.map((p) => (
                    <li key={p.id}>{p.guru.name}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <form action={deleteKelas} className="rounded-lg border-coral-500/30 bg-coral-500/10/60 p-3">
            <input type="hidden" name="id" value={k.id} />
            <p className="text-xs font-medium text-coral-300">
              Hapus kelas {k.name} beserta anggota dan daftar gurunya.
            </p>
            <p className="mt-0.5 text-xs text-coral-300/80">
              Hanya bisa dihapus jika kelas belum punya mapel, jadwal, atau tugas.
            </p>
            <label className="mt-2 flex items-center gap-2 text-xs text-coral-300">
              <input
                type="checkbox"
                name="konfirmasi"
                value="ya"
                required
                className="h-4 w-4 rounded border-coral-500/40 accent-coral-500"
              />
              Saya yakin ingin menghapus kelas ini
            </label>
            <button
              type="submit"
              className="mt-2 rounded-lg border-coral-500/40 bg-white px-3 py-1.5 text-xs font-semibold text-coral-300 hover:bg-coral-500/10"
            >
              Hapus Kelas
            </button>
          </form>
        </div>
      </details>
    </Card>
  );
}
