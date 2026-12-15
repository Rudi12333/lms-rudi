import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, Badge, EmptyState } from "@/components/ui";
import { Flash, FormField, FormSelect, SubmitButton } from "@/components/form";
import { createMapel } from "@/app/actions";
import { pick, type SearchParams } from "@/lib/params";

export default async function AdminMapelPage(props: { searchParams: SearchParams }) {
  await requireRole("ADMIN");
  const params = await props.searchParams;

  const [mapel, kelas, guru] = await Promise.all([
    prisma.mapel.findMany({
      include: { kelas: true, guru: true, _count: { select: { tugas: true } } },
      orderBy: [{ kelas: { name: "asc" } }, { nama: "asc" }],
    }),
    prisma.kelas.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({
      where: { role: "GURU" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const guruOptions = [
    { value: "", label: "Kosongkan" },
    ...guru.map((g) => ({ value: g.id, label: g.name })),
  ];

  return (
    <>
      <h1 className="text-xl font-bold text-white">Mata Pelajaran</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Alokasi mata pelajaran per kelas dan penugasan guru pengampu.
      </p>

      <Flash sukses={pick(params.sukses)} error={pick(params.error)} />

      <Card title="Tambah Mata Pelajaran">
        {kelas.length === 0 ? (
          <EmptyState message="Buat kelas terlebih dahulu di menu Kelas." />
        ) : (
          <form action={createMapel} className="grid gap-4 sm:grid-cols-2">
            <FormField label="Kode Mapel" name="kode" placeholder="Contoh: DDP-XPPLG1" />
            <FormField
              label="Nama Mata Pelajaran"
              name="nama"
              placeholder="Contoh: Dasar-Dasar Pemrograman"
            />
            <FormSelect
              label="Kelas"
              name="kelasId"
              options={kelas.map((k) => ({ value: k.id, label: k.name }))}
            />
            <FormSelect label="Guru Pengampu" name="guruId" options={guruOptions} required={false} />
            <div className="sm:col-span-2">
              <SubmitButton label="Simpan Mata Pelajaran" />
            </div>
          </form>
        )}
      </Card>

      <Card title={`Total Mata Pelajaran (${mapel.length})`}>
        {mapel.length === 0 ? (
          <EmptyState message="Belum ada mata pelajaran." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs text-teal-300/80">
                  <th className="py-2 pr-3">Kode</th>
                  <th className="py-2 pr-3">Nama Mapel</th>
                  <th className="py-2 pr-3">Kelas</th>
                  <th className="py-2 pr-3">Guru Pengampu</th>
                  <th className="py-2 pr-3">Tugas</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {mapel.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-3 font-mono text-xs text-teal-300/80">{m.kode}</td>
                    <td className="py-2 pr-3 font-medium text-white">{m.nama}</td>
                    <td className="py-2 pr-3 text-teal-200">{m.kelas.name}</td>
                    <td className="py-2 pr-3 text-teal-200">{m.guru?.name ?? "-"}</td>
                    <td className="py-2 pr-3 text-teal-200">{m._count.tugas}</td>
                    <td className="py-2">
                      <Badge tone={m.guruId ? "green" : "red"}>
                        {m.guruId ? "Terisi" : "Kosong"}
                      </Badge>
                    </td>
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
