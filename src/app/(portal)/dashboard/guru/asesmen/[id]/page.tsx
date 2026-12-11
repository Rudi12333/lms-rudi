import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { SearchParams } from "@/lib/params";
import { Card, Badge, EmptyState, StatCard } from "@/components/ui";
import { Flash, FormField, FormSelect, SubmitButton } from "@/components/form";
import { addSoal, deleteSoal, toggleAsesmenStatus } from "@/app/actions-pengembangan";

export default async function GuruAsesmenDetailPage(props: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const session = await requireRole("GURU");
  const { id } = await props.params;
  const params = await props.searchParams;

  const asesmen = await prisma.asesmen.findUnique({
    where: { id },
    include: {
      mapel: true,
      kelas: true,
      soal: { orderBy: { urutan: "asc" } },
      jawaban: {
        include: { siswa: true },
        orderBy: { skor: "desc" },
      },
    },
  });
  if (!asesmen || asesmen.guruId !== session.userId) notFound();

  const rataRata =
    asesmen.jawaban.length > 0
      ? asesmen.jawaban.reduce(
          (total: number, j: { skor: number }) => total + j.skor,
          0,
        ) / asesmen.jawaban.length
      : null;

  return (
    <>
      <div>
        <Link href="/dashboard/guru/asesmen" className="text-sm text-teal-300 hover:underline">
          ← Kembali ke daftar asesmen
        </Link>
        <h1 className="mt-2 text-xl font-bold text-white">{asesmen.judul}</h1>
        <p className="mt-1 text-sm text-teal-300/80">
          {asesmen.mapel.nama} • {asesmen.kelas.name}
          {asesmen.deskripsi ? ` • ${asesmen.deskripsi}` : ""}
        </p>
      </div>

      <Flash sukses={params.sukses} error={params.error} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Status" value={asesmen.status === "TERBIT" ? "Terbit" : "Draft"} tone="blue" />
        <StatCard label="Jumlah Soal" value={asesmen.soal.length} tone="violet" />
        <StatCard label="Sudah Mengerjakan" value={asesmen.jawaban.length} tone="amber" />
        <StatCard
          label="Rata-rata Skor"
          value={rataRata !== null ? rataRata.toFixed(1) : "-"}
          tone="emerald"
        />
      </div>

      <Card title={asesmen.status === "TERBIT" ? "Asesmen sedang terbit" : "Asesmen masih draft"}>
        <p className="mb-3 text-sm text-slate-300">
          {asesmen.status === "TERBIT"
            ? "Siswa di kelas ini sudah bisa mengerjakan. Kembalikan ke draft untuk menyembunyikannya."
            : "Siswa belum bisa melihat asesmen ini. Tambahkan soal lalu terbitkan."}
        </p>
        <form action={toggleAsesmenStatus}>
          <input type="hidden" name="id" value={asesmen.id} />
          <SubmitButton
            label={asesmen.status === "TERBIT" ? "Kembalikan ke Draft" : "Terbitkan untuk Siswa"}
          />
        </form>
      </Card>

      <Card title="Tambah Soal Pilihan Ganda">
        <form action={addSoal} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="asesmenId" value={asesmen.id} />
          <div className="sm:col-span-2">
            <FormField label="Pertanyaan" name="pertanyaan" placeholder="Tulis pertanyaan..." />
          </div>
          <FormField label="Opsi A" name="opsiA" />
          <FormField label="Opsi B" name="opsiB" />
          <FormField label="Opsi C" name="opsiC" />
          <FormField label="Opsi D" name="opsiD" />
          <FormSelect
            label="Kunci Jawaban"
            name="kunci"
            options={[
              { value: "A", label: "A" },
              { value: "B", label: "B" },
              { value: "C", label: "C" },
              { value: "D", label: "D" },
            ]}
          />
          <div className="flex items-end">
            <SubmitButton label="Tambah Soal" />
          </div>
        </form>
      </Card>

      <Card title={`Soal (${asesmen.soal.length})`}>
        {asesmen.soal.length === 0 ? (
          <EmptyState message="Belum ada soal. Tambahkan soal pertama di atas." />
        ) : (
          <ol className="space-y-3">
            {asesmen.soal.map(
              (
                s: {
                  id: string;
                  pertanyaan: string;
                  opsiA: string;
                  opsiB: string;
                  opsiC: string;
                  opsiD: string;
                  kunci: string;
                },
                i: number,
              ) => (
                <li key={s.id} className="rounded-lg border border-white/10 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-white">
                      {i + 1}. {s.pertanyaan}
                    </p>
                    <form action={deleteSoal}>
                      <input type="hidden" name="id" value={s.id} />
                      <button
                        type="submit"
                        className="shrink-0 rounded-md border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/10"
                      >
                        Hapus
                      </button>
                    </form>
                  </div>
                  <ul className="mt-2 grid gap-1 text-sm text-teal-200 sm:grid-cols-2">
                    {(["A", "B", "C", "D"] as const).map((huruf) => (
                      <li key={huruf} className="flex items-center gap-2">
                        <span>
                          {huruf}. {s[`opsi${huruf}`]}
                        </span>
                        {s.kunci === huruf ? <Badge tone="green">Kunci</Badge> : null}
                      </li>
                    ))}
                  </ul>
                </li>
              ),
            )}
          </ol>
        )}
      </Card>

      <Card title={`Hasil Siswa (${asesmen.jawaban.length})`}>
        {asesmen.jawaban.length === 0 ? (
          <EmptyState message="Belum ada siswa yang mengerjakan." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs text-teal-300/80">
                  <th className="py-2 pr-3">Siswa</th>
                  <th className="py-2 pr-3">Benar</th>
                  <th className="py-2 pr-3">Skor</th>
                  <th className="py-2">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {asesmen.jawaban.map(
                  (j: {
                    id: string;
                    benar: number;
                    totalSoal: number;
                    skor: number;
                    submittedAt: Date;
                    siswa: { name: string };
                  }) => (
                    <tr key={j.id}>
                      <td className="py-2 pr-3 font-medium text-white">{j.siswa.name}</td>
                      <td className="py-2 pr-3 text-teal-200">
                        {j.benar}/{j.totalSoal}
                      </td>
                      <td className="py-2 pr-3">
                        <Badge tone={j.skor >= 75 ? "green" : j.skor >= 50 ? "amber" : "red"}>
                          {j.skor}
                        </Badge>
                      </td>
                      <td className="py-2 text-teal-200">
                        {new Date(j.submittedAt).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
