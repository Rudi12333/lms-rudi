import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, EmptyState } from "@/components/ui";
import { SubmitButton } from "@/components/form";
import { submitAsesmen } from "@/app/actions-pengembangan";

export default async function SiswaKerjakanAsesmenPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("SISWA");
  const { id } = await props.params;

  const asesmen = await prisma.asesmen.findUnique({
    where: { id },
    include: {
      mapel: true,
      kelas: { include: { anggota: { where: { siswaId: session.userId } } } },
      soal: { orderBy: { urutan: "asc" } },
      jawaban: { where: { siswaId: session.userId } },
    },
  });
  if (!asesmen || asesmen.status !== "TERBIT" || asesmen.kelas.anggota.length === 0) {
    notFound();
  }
  if (asesmen.jawaban.length > 0) {
    redirect("/dashboard/siswa/asesmen?error=Anda+sudah+mengerjakan+asesmen+ini");
  }
  if (asesmen.deadline && asesmen.deadline < new Date()) {
    redirect("/dashboard/siswa/asesmen?error=Deadline+asesmen+sudah+lewat");
  }

  return (
    <>
      <div>
        <Link href="/dashboard/siswa/asesmen" className="text-sm text-teal-300 hover:underline">
          ← Kembali ke daftar asesmen
        </Link>
        <h1 className="mt-2 text-xl font-bold text-white">{asesmen.judul}</h1>
        <p className="mt-1 text-sm text-teal-300/80">
          {asesmen.mapel.nama} • {asesmen.kelas.name} • {asesmen.soal.length} soal
          {asesmen.deskripsi ? ` • ${asesmen.deskripsi}` : ""}
        </p>
        <p className="mt-1 text-xs text-amber-300/90">
          Perhatian: asesmen hanya bisa dikirim satu kali. Periksa jawabanmu sebelum mengirim.
        </p>
      </div>

      {asesmen.soal.length === 0 ? (
        <EmptyState message="Asesmen ini belum memiliki soal." />
      ) : (
        <form action={submitAsesmen} className="space-y-5">
          <input type="hidden" name="asesmenId" value={asesmen.id} />
          {asesmen.soal.map(
            (
              s: {
                id: string;
                pertanyaan: string;
                opsiA: string;
                opsiB: string;
                opsiC: string;
                opsiD: string;
              },
              i: number,
            ) => (
              <Card key={s.id} title={`Soal ${i + 1}`}>
                <p className="mb-3 text-sm font-medium text-white">{s.pertanyaan}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(["A", "B", "C", "D"] as const).map((huruf) => (
                    <label
                      key={huruf}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-white/10 px-3 py-2.5 text-sm text-teal-100 transition hover:border-teal-500/60 has-checked:border-teal-400 has-checked:bg-teal-950/60"
                    >
                      <input
                        type="radio"
                        name={`soal_${s.id}`}
                        value={huruf}
                        required
                        className="accent-teal-500"
                      />
                      <span>
                        <span className="font-semibold">{huruf}.</span> {s[`opsi${huruf}`]}
                      </span>
                    </label>
                  ))}
                </div>
              </Card>
            ),
          )}
          <SubmitButton label="Kirim Jawaban" />
        </form>
      )}
    </>
  );
}
