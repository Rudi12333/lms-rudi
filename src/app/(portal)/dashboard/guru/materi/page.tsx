import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pick, type SearchParams } from "@/lib/params";
import { Card, Badge, EmptyState } from "@/components/ui";
import { Flash, FormField, FormSelect, SubmitButton } from "@/components/form";
import { createMateri, deleteMateri } from "@/app/actions-pengembangan";
import { ACCEPT_BERKAS, formatUkuranBerkas, KETERANGAN_BERKAS } from "@/lib/berkas";

export default async function GuruMateriPage(props: { searchParams: SearchParams }) {
  const session = await requireRole("GURU");
  const params = await props.searchParams;
  const q = pick(params.q)?.trim() ?? "";

  const [mapel, materi] = await Promise.all([
    prisma.mapel.findMany({
      where: { guruId: session.userId },
      include: { kelas: true },
      orderBy: { nama: "asc" },
    }),
    prisma.materi.findMany({
      where: {
        guruId: session.userId,
        ...(q ? { judul: { contains: q } } : {}),
      },
      include: {
        mapel: true,
        kelas: true,
        // Metadata saja; isi berkas (data) tidak pernah diambil di daftar.
        berkas: { select: { id: true, nama: true, ukuran: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <>
      <h1 className="text-xl font-bold text-white">Materi Pembelajaran</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Terbitkan materi teks, video, dokumen, atau tautan untuk kelas yang kamu ampu.
      </p>

      <Flash sukses={params.sukses} error={params.error} />

      <Card title="Terbitkan Materi Baru">
        {mapel.length === 0 ? (
          <EmptyState message="Anda belum memiliki mata pelajaran. Hubungi kurikulum." />
        ) : (
          <form action={createMateri} className="grid gap-4 sm:grid-cols-2">
            <FormField label="Judul Materi" name="judul" placeholder="Contoh: Pengenalan Variabel" />
            <FormSelect
              label="Mata Pelajaran"
              name="mapelId"
              options={mapel.map((m: { id: string; nama: string; kelas: { name: string } }) => ({
                value: m.id,
                label: `${m.nama} - ${m.kelas.name}`,
              }))}
            />
            <FormSelect
              label="Tipe Materi"
              name="tipe"
              defaultValue="TEKS"
              options={[
                { value: "TEKS", label: "Teks / bacaan" },
                { value: "VIDEO", label: "Video (tautan)" },
                { value: "DOKUMEN", label: "Dokumen (tautan)" },
                { value: "LINK", label: "Tautan lain" },
              ]}
            />
            <FormField
              label="Tautan (wajib untuk video/link, atau bila tanpa berkas)"
              name="tautan"
              type="url"
              required={false}
              placeholder="https://..."
            />
            <div className="sm:col-span-2">
              <label htmlFor="berkas" className="mb-1.5 block text-xs font-medium text-slate-300">
                Unggah Berkas Materi (opsional)
              </label>
              <input
                id="berkas"
                name="berkas"
                type="file"
                accept={ACCEPT_BERKAS}
                className="w-full rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-100 outline-none transition file:mr-3 file:rounded-md file:border-0 file:bg-teal-600 file:px-3 file:py-1 file:text-xs file:font-medium file:text-white hover:file:bg-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              />
              <p className="mt-1 text-xs text-teal-300/70">
                {KETERANGAN_BERKAS} Bila berkas diunggah, materi dianggap dokumen dan tautan
                tidak wajib.
              </p>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="deskripsi" className="mb-1.5 block text-xs font-medium text-slate-300">
                Isi / Deskripsi Materi
              </label>
              <textarea
                id="deskripsi"
                name="deskripsi"
                rows={4}
                placeholder="Tulis ringkasan atau isi materi untuk siswa..."
                className="w-full rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
            <div className="sm:col-span-2">
              <SubmitButton label="Terbitkan Materi" />
            </div>
          </form>
        )}
      </Card>

      <Card title={`Materi Saya (${materi.length})`}>
        <form method="get" className="mb-4 flex gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Cari judul materi..."
            className="w-full rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-teal-500"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            Cari
          </button>
        </form>
        {materi.length === 0 ? (
          <EmptyState message={q ? "Tidak ada materi yang cocok dengan pencarian." : "Belum ada materi. Terbitkan materi pertamamu di atas."} />
        ) : (
          <div className="space-y-3">
            {materi.map(
              (m: {
                id: string;
                judul: string;
                deskripsi: string;
                tipe: string;
                tautan: string | null;
                createdAt: Date;
                mapel: { nama: string };
                kelas: { name: string };
                berkas: { id: string; nama: string; ukuran: number } | null;
              }) => (
                <div key={m.id} className="rounded-lg border border-white/10 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">{m.judul}</p>
                      <p className="mt-0.5 text-xs text-teal-300/80">
                        {m.mapel.nama} • {m.kelas.name} •{" "}
                        {new Date(m.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="blue">{m.tipe}</Badge>
                      <form action={deleteMateri}>
                        <input type="hidden" name="id" value={m.id} />
                        <button
                          type="submit"
                          className="rounded-md border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/10"
                        >
                          Hapus
                        </button>
                      </form>
                    </div>
                  </div>
                  {m.deskripsi ? (
                    <p className="mt-2 text-sm whitespace-pre-line text-teal-200">{m.deskripsi}</p>
                  ) : null}
                  {m.tautan ? (
                    <a
                      href={m.tautan}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 mr-4 inline-block text-sm font-medium text-teal-300 hover:underline"
                    >
                      Buka tautan materi →
                    </a>
                  ) : null}
                  {m.berkas ? (
                    <a
                      href={`/api/berkas/${m.berkas.id}`}
                      className="mt-2 inline-block text-sm font-medium text-teal-300 hover:underline"
                    >
                      Unduh berkas ({m.berkas.nama}, {formatUkuranBerkas(m.berkas.ukuran)})
                    </a>
                  ) : null}
                </div>
              ),
            )}
          </div>
        )}
      </Card>
    </>
  );
}
