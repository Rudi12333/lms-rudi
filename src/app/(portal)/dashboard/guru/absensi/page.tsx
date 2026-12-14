import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, StatCard, EmptyState } from "@/components/ui";
import { Flash, SubmitButton } from "@/components/form";
import { pick, type SearchParams } from "@/lib/params";
import { simpanAbsensi } from "./actions";
import {
  STATUS_ABSENSI,
  STATUS_LABEL,
  STATUS_STAT_TONE,
  formatTanggal,
  hariIniJakarta,
  hitungPerStatus,
  isStatusAbsensi,
  tanggalTerpilih,
} from "./absensi-lib";

const CONTROL_CLASS =
  "w-full rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20";
const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-slate-300";

export default async function GuruAbsensiPage(props: { searchParams: SearchParams }) {
  const session = await requireRole("GURU");
  const params = await props.searchParams;

  const tanggal = tanggalTerpilih(pick(params.tanggal));

  // Kelas yang diampu (KelasGuru) atau diwali guru ini.
  const kelasList = await prisma.kelas.findMany({
    where: {
      OR: [
        { waliKelasId: session.userId },
        { pengampu: { some: { guruId: session.userId } } },
      ],
    },
    orderBy: { name: "asc" },
  });

  const kelasTerpilih =
    kelasList.find((k) => k.id === pick(params.kelasId)) ?? kelasList[0] ?? null;

  // Mapel di kelas terpilih yang diajar guru ini; kosong = absensi umum.
  const mapelList = kelasTerpilih
    ? await prisma.mapel.findMany({
        where: { kelasId: kelasTerpilih.id, guruId: session.userId },
        orderBy: { nama: "asc" },
      })
    : [];
  const mapelTerpilih =
    mapelList.find((m) => m.id === pick(params.mapelId)) ?? null;

  const anggota = kelasTerpilih
    ? await prisma.kelasSiswa.findMany({
        where: { kelasId: kelasTerpilih.id },
        include: { siswa: { select: { id: true, name: true } } },
        orderBy: { siswa: { name: "asc" } },
      })
    : [];
  const tercatat = kelasTerpilih
    ? await prisma.absensi.findMany({
        where: {
          kelasId: kelasTerpilih.id,
          tanggal,
          mapelId: mapelTerpilih?.id ?? null,
        },
      })
    : [];

  const tercatatPerSiswa = new Map(tercatat.map((a) => [a.siswaId, a]));
  const rekap = hitungPerStatus(tercatat);

  return (
    <>
      <h1 className="text-xl font-bold text-white">Absensi</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Catat kehadiran siswa kelas yang kamu ampu atau kamu wali. Kosongkan mata
        pelajaran untuk absensi umum (harian).
      </p>

      <Flash sukses={pick(params.sukses)} error={pick(params.error)} />

      {kelasList.length === 0 || !kelasTerpilih ? (
        <EmptyState message="Anda belum menjadi pengampu atau wali kelas mana pun. Hubungi kurikulum atau admin." />
      ) : (
        <>
          <Card title="Pilih Kelas dan Tanggal">
            <form method="get" className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="kelasId" className={LABEL_CLASS}>
                  Kelas
                </label>
                <select
                  id="kelasId"
                  name="kelasId"
                  defaultValue={kelasTerpilih.id}
                  className={CONTROL_CLASS}
                >
                  {kelasList.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name}
                      {k.waliKelasId === session.userId ? " (wali kelas)" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tanggal" className={LABEL_CLASS}>
                  Tanggal
                </label>
                <input
                  id="tanggal"
                  name="tanggal"
                  type="date"
                  defaultValue={tanggal}
                  max={hariIniJakarta()}
                  className={CONTROL_CLASS}
                />
              </div>
              <div>
                <label htmlFor="mapelId" className={LABEL_CLASS}>
                  Mata Pelajaran (opsional)
                </label>
                <select
                  id="mapelId"
                  name="mapelId"
                  defaultValue={mapelTerpilih?.id ?? ""}
                  className={CONTROL_CLASS}
                >
                  <option value="">Absensi umum</option>
                  {mapelList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-500 active:bg-teal-700"
              >
                Tampilkan
              </button>
            </form>
            <p className="mt-3 text-xs text-slate-400">
              Pilihan mata pelajaran mengikuti kelas yang sedang ditampilkan. Bila
              mengganti kelas, klik Tampilkan dulu, lalu pilih mata pelajarannya.
            </p>
          </Card>

          <Card
            title={`Absensi ${kelasTerpilih.name} — ${formatTanggal(tanggal)}`}
            desc={
              mapelTerpilih
                ? `Mata pelajaran: ${mapelTerpilih.nama} • ${anggota.length} siswa`
                : `Absensi umum • ${anggota.length} siswa`
            }
          >
            {anggota.length === 0 ? (
              <EmptyState message="Belum ada siswa di kelas ini. Minta kurikulum atau admin menambahkan siswa." />
            ) : (
              <form action={simpanAbsensi}>
                <input type="hidden" name="kelasId" value={kelasTerpilih.id} />
                <input type="hidden" name="tanggal" value={tanggal} />
                <input type="hidden" name="mapelId" value={mapelTerpilih?.id ?? ""} />
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-xs text-teal-300/80">
                        <th className="py-2 pr-3">Nama Siswa</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2">Catatan (opsional)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {anggota.map(({ siswa }) => {
                        const lama = tercatatPerSiswa.get(siswa.id);
                        const statusAwal =
                          lama && isStatusAbsensi(lama.status) ? lama.status : "HADIR";
                        return (
                          <tr key={siswa.id}>
                            <td className="py-2 pr-3 font-medium text-white">
                              {siswa.name}
                              {lama ? (
                                <span className="ml-2 text-xs font-normal text-teal-300/70">
                                  sudah dicatat
                                </span>
                              ) : null}
                            </td>
                            <td className="py-2 pr-3">
                              <div className="flex flex-wrap gap-x-3 gap-y-1">
                                {STATUS_ABSENSI.map((status) => (
                                  <label
                                    key={status}
                                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-200"
                                  >
                                    <input
                                      type="radio"
                                      name={`status_${siswa.id}`}
                                      value={status}
                                      defaultChecked={statusAwal === status}
                                      className="accent-teal-500"
                                    />
                                    {STATUS_LABEL[status]}
                                  </label>
                                ))}
                              </div>
                            </td>
                            <td className="py-2">
                              <input
                                type="text"
                                name={`catatan_${siswa.id}`}
                                defaultValue={lama?.catatan ?? ""}
                                maxLength={500}
                                placeholder="Mis. surat izin dari orang tua"
                                aria-label={`Catatan untuk ${siswa.name}`}
                                className="w-full min-w-44 rounded-md border border-slate-700 bg-[#0d1117] px-2 py-1.5 text-xs text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <SubmitButton label="Simpan Absensi" />
                  <p className="text-xs text-slate-400">
                    Menyimpan ulang pada kelas, tanggal, dan mata pelajaran yang sama
                    akan memperbarui catatan sebelumnya.
                  </p>
                </div>
              </form>
            )}
          </Card>

          <div>
            <h2 className="mb-3 text-sm font-semibold text-slate-100">
              Rekap {formatTanggal(tanggal)}
              {mapelTerpilih ? ` — ${mapelTerpilih.nama}` : " — Absensi Umum"}
            </h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {STATUS_ABSENSI.map((status) => (
                <StatCard
                  key={status}
                  label={STATUS_LABEL[status]}
                  value={rekap[status]}
                  tone={STATUS_STAT_TONE[status]}
                />
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-400">
              {tercatat.length} dari {anggota.length} siswa sudah dicatat pada pilihan
              ini.
            </p>
          </div>
        </>
      )}
    </>
  );
}
