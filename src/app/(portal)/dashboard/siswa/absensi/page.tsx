import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, StatCard, Badge, EmptyState } from "@/components/ui";
import {
  STATUS_ABSENSI,
  STATUS_BADGE_TONE,
  STATUS_LABEL,
  STATUS_STAT_TONE,
  formatTanggal,
  isStatusAbsensi,
} from "../../guru/absensi/absensi-lib";

export default async function SiswaAbsensiPage() {
  const session = await requireRole("SISWA");

  const [perStatus, riwayat] = await Promise.all([
    prisma.absensi.groupBy({
      by: ["status"],
      where: { siswaId: session.userId },
      _count: { _all: true },
    }),
    prisma.absensi.findMany({
      where: { siswaId: session.userId },
      include: {
        kelas: { select: { name: true } },
        mapel: { select: { nama: true } },
      },
      orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }],
      take: 100,
    }),
  ]);

  const jumlah = new Map(perStatus.map((p) => [p.status, p._count._all]));
  const total = perStatus.reduce((t, p) => t + p._count._all, 0);

  return (
    <>
      <h1 className="text-xl font-bold text-white">Absensi Saya</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Ringkasan dan riwayat kehadiranmu yang dicatat guru.
      </p>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATUS_ABSENSI.map((status) => (
          <StatCard
            key={status}
            label={STATUS_LABEL[status]}
            value={jumlah.get(status) ?? 0}
            hint={`dari ${total} catatan`}
            tone={STATUS_STAT_TONE[status]}
          />
        ))}
      </div>

      <Card title="Riwayat Absensi" desc="100 catatan terakhir, terbaru di atas">
        {riwayat.length === 0 ? (
          <EmptyState message="Belum ada catatan absensi untukmu." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs text-teal-300/80">
                  <th className="py-2 pr-3">Tanggal</th>
                  <th className="py-2 pr-3">Kelas</th>
                  <th className="py-2 pr-3">Mata Pelajaran</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {riwayat.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 pr-3 whitespace-nowrap text-slate-200">
                      {formatTanggal(a.tanggal)}
                    </td>
                    <td className="py-2 pr-3 text-slate-200">{a.kelas.name}</td>
                    <td className="py-2 pr-3 text-slate-200">
                      {a.mapel ? a.mapel.nama : "Umum"}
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
                    <td className="py-2 text-slate-400">{a.catatan ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
