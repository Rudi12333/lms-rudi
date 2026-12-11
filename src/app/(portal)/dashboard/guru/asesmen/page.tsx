import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { SearchParams } from "@/lib/params";
import { Card, Badge, EmptyState } from "@/components/ui";
import { Flash, FormField, FormSelect, SubmitButton } from "@/components/form";
import { createAsesmen, deleteAsesmen } from "@/app/actions-pengembangan";

export default async function GuruAsesmenPage(props: { searchParams: SearchParams }) {
  const session = await requireRole("GURU");
  const params = await props.searchParams;

  const [mapel, asesmen] = await Promise.all([
    prisma.mapel.findMany({
      where: { guruId: session.userId },
      include: { kelas: true },
      orderBy: { nama: "asc" },
    }),
    prisma.asesmen.findMany({
      where: { guruId: session.userId },
      include: {
        mapel: true,
        kelas: true,
        _count: { select: { soal: true, jawaban: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <>
      <h1 className="text-xl font-bold text-white">Asesmen / Kuis</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Buat kuis pilihan ganda, tambahkan soal, lalu terbitkan. Nilai siswa dihitung otomatis.
      </p>

      <Flash sukses={params.sukses} error={params.error} />

      <Card title="Buat Asesmen Baru">
        {mapel.length === 0 ? (
          <EmptyState message="Anda belum memiliki mata pelajaran. Hubungi kurikulum." />
        ) : (
          <form action={createAsesmen} className="grid gap-4 sm:grid-cols-2">
            <FormField label="Judul Asesmen" name="judul" placeholder="Contoh: Kuis Bab 1" />
            <FormSelect
              label="Mata Pelajaran"
              name="mapelId"
              options={mapel.map((m: { id: string; nama: string; kelas: { name: string } }) => ({
                value: m.id,
                label: `${m.nama} - ${m.kelas.name}`,
              }))}
            />
            <FormField label="Deadline (opsional)" name="deadline" type="datetime-local" required={false} />
            <FormField label="Deskripsi (opsional)" name="deskripsi" required={false} placeholder="Petunjuk pengerjaan..." />
            <div className="sm:col-span-2">
              <SubmitButton label="Buat Asesmen" />
            </div>
          </form>
        )}
      </Card>

      <Card title={`Daftar Asesmen (${asesmen.length})`}>
        {asesmen.length === 0 ? (
          <EmptyState message="Belum ada asesmen. Buat asesmen pertamamu di atas." />
        ) : (
          <div className="space-y-3">
            {asesmen.map(
              (a: {
                id: string;
                judul: string;
                status: string;
                deadline: Date | null;
                mapel: { nama: string };
                kelas: { name: string };
                _count: { soal: number; jawaban: number };
              }) => (
                <div key={a.id} className="rounded-lg border border-white/10 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/guru/asesmen/${a.id}`}
                        className="text-sm font-semibold text-white hover:text-teal-300 hover:underline"
                      >
                        {a.judul}
                      </Link>
                      <p className="mt-0.5 text-xs text-teal-300/80">
                        {a.mapel.nama} • {a.kelas.name} • {a._count.soal} soal •{" "}
                        {a._count.jawaban} siswa sudah mengerjakan
                        {a.deadline
                          ? ` • Deadline ${new Date(a.deadline).toLocaleString("id-ID", {
                              day: "numeric",
                              month: "long",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={a.status === "TERBIT" ? "green" : "amber"}>
                        {a.status === "TERBIT" ? "Terbit" : "Draft"}
                      </Badge>
                      <form action={deleteAsesmen}>
                        <input type="hidden" name="id" value={a.id} />
                        <button
                          type="submit"
                          className="rounded-md border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/10"
                        >
                          Hapus
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              ),
            )}
          </div>
        )}
      </Card>
    </>
  );
}
