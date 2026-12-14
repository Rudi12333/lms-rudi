import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, StatCard, Badge, EmptyState } from "@/components/ui";
import { pick, type SearchParams } from "@/lib/params";
import {
  STATUS_ABSENSI,
  STATUS_BADGE_TONE,
  STATUS_LABEL,
  STATUS_STAT_TONE,
  formatTanggal,
  hariIniJakarta,
  hitungPerStatus,
  isStatusAbsensi,
  tanggalTerpilih,
} from "../../guru/absensi/absensi-lib";

const CONTROL_CLASS =
  "w-full rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20";
const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-slate-300";

export default async function KepsekAbsensiPage(props: { searchParams: SearchParams }) {
  await requireRole("KEPSEK", "ADMIN");
  const params = await props.searchParams;

  const tanggal = tanggalTerpilih(pick(params.tanggal));

  const kelasList = await prisma.kelas.findMany({ orderBy: { name: "asc" } });
  const kelasTerpilih =
    kelasList.find((k) => k.id === pick(params.kelasId)) ?? kelasList[0] ?? null;

  const catatan = kelasTerpilih
    ? await prisma.absensi.findMany({
        where: { kelasId: kelasTerpilih.id, tanggal },
        include: {
          siswa: { select: { name: true } },
          mapel: { select: { nama: true } },
          dicatatOleh: { select: { name: true } },
        },
        orderBy: [{ siswa: { name: "asc" } }, { createdAt: "asc" }],
      })
    : [];

  const rekap = hitungPerStatus(catatan);

  return (
    <>
      <h1 className="text-xl font-bold text-white">Rekap Absensi</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Pantau kehadiran siswa per kelas dan tanggal. Halaman ini hanya untuk
        dilihat; pencatatan dilakukan oleh guru.
      </p>

      {kelasList.length === 0 || !kelasTerpilih ? (
        <EmptyState message="Belum ada kelas yang terdaftar." />
      ) : (
        <>
          <Card title="Pilih Kelas dan Tanggal">
            <form method="get" className="grid items-end gap-4 sm:grid-cols-3">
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
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-500 active:bg-teal-700"
              >
                Tampilkan
              </button>
            </form>
          </Card>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {STATUS_ABSENSI.map((status) => (
              <StatCard
                key={status}
                label={STATUS_LABEL[status]}
                value={rekap[status]}
                hint={`dari ${catatan.length} catatan`}
                tone={STATUS_STAT_TONE[status]}
              />
            ))}
          </div>

          <Card
            title={`Absensi ${kelasTerpilih.name} — ${formatTanggal(tanggal)}`}
            desc="Termasuk absensi umum dan per mata pelajaran pada tanggal tersebut"
          >
            {catatan.length === 0 ? (
              <EmptyState
                message={`Belum ada absensi tercatat untuk kelas ${kelasTerpilih.name} pada ${formatTanggal(tanggal)}.`}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs text-teal-300/80">
                      <th className="py-2 pr-3">Nama Siswa</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Mata Pelajaran</th>
                      <th className="py-2 pr-3">Catatan</th>
                      <th className="py-2">Dicatat Oleh</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {catatan.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2 pr-3 font-medium text-white">
                          {a.siswa.name}
                        </td>
                        <td className="py-2 pr-3">
                          {isStatusAbsensi(a.status) ? (
                            <Badge tone={STATUS_BADGE_TONE[a.status]}>
                              {STATUS_LABEL[a.status]}
                            </Badge>
                          ) : (
                            <Badge>{a.status}</Badge>
                          )}
                        </td>
                        <td className="py-2 pr-3 text-slate-200">
                          {a.mapel ? a.mapel.nama : "Umum"}
                        </td>
                        <td className="py-2 pr-3 text-slate-400">
                          {a.catatan ?? "-"}
                        </td>
                        <td className="py-2 text-slate-400">{a.dicatatOleh.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </>
  );
}
