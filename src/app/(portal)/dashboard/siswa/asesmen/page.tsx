import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { SearchParams } from "@/lib/params";
import { Card, Badge, EmptyState } from "@/components/ui";
import { Flash } from "@/components/form";

export default async function SiswaAsesmenPage(props: { searchParams: SearchParams }) {
  const session = await requireRole("SISWA");
  const params = await props.searchParams;

  const asesmen = await prisma.asesmen.findMany({
    where: {
      status: "TERBIT",
      kelas: { anggota: { some: { siswaId: session.userId } } },
    },
    include: {
      mapel: true,
      kelas: true,
      _count: { select: { soal: true } },
      jawaban: { where: { siswaId: session.userId } },
    },
    orderBy: { createdAt: "desc" },
  });

  const sekarang = new Date();

  return (
    <>
      <h1 className="text-xl font-bold text-white">Asesmen / Kuis</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Kuis pilihan ganda dari gurumu. Setiap asesmen hanya bisa dikerjakan satu kali.
      </p>

      <Flash sukses={params.sukses} error={params.error} />

      <Card title={`Daftar Asesmen (${asesmen.length})`}>
        {asesmen.length === 0 ? (
          <EmptyState message="Belum ada asesmen yang diterbitkan untuk kelasmu." />
        ) : (
          <div className="space-y-3">
            {asesmen.map(
              (a: {
                id: string;
                judul: string;
                deskripsi: string;
                deadline: Date | null;
                mapel: { nama: string };
                kelas: { name: string };
                _count: { soal: number };
                jawaban: { skor: number; benar: number; totalSoal: number }[];
              }) => {
                const hasil = a.jawaban[0];
                const lewat = a.deadline !== null && a.deadline < sekarang;
                return (
                  <div key={a.id} className="rounded-lg border border-white/10 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">{a.judul}</p>
                        <p className="mt-0.5 text-xs text-teal-300/80">
                          {a.mapel.nama} • {a.kelas.name} • {a._count.soal} soal
                          {a.deadline
                            ? ` • Deadline ${new Date(a.deadline).toLocaleString("id-ID", {
                                day: "numeric",
                                month: "long",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}`
                            : ""}
                        </p>
                        {a.deskripsi ? (
                          <p className="mt-1 text-sm text-teal-200">{a.deskripsi}</p>
                        ) : null}
                      </div>
                      {hasil ? (
                        <Badge tone={hasil.skor >= 75 ? "green" : "amber"}>
                          Skor {hasil.skor} ({hasil.benar}/{hasil.totalSoal} benar)
                        </Badge>
                      ) : lewat ? (
                        <Badge tone="red">Deadline lewat</Badge>
                      ) : (
                        <Link
                          href={`/dashboard/siswa/asesmen/${a.id}`}
                          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-500"
                        >
                          Kerjakan
                        </Link>
                      )}
                    </div>
                  </div>
                );
              },
            )}
          </div>
        )}
      </Card>
    </>
  );
}
