import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pick, type SearchParams } from "@/lib/params";
import { Card, Badge, EmptyState } from "@/components/ui";
import { formatUkuranBerkas } from "@/lib/berkas";

export default async function SiswaMateriPage(props: { searchParams: SearchParams }) {
  const session = await requireRole("SISWA");
  const params = await props.searchParams;
  const q = pick(params.q)?.trim() ?? "";
  const tipe = pick(params.tipe)?.trim() ?? "";

  const materi = await prisma.materi.findMany({
    where: {
      kelas: { anggota: { some: { siswaId: session.userId } } },
      ...(q ? { judul: { contains: q } } : {}),
      ...(tipe ? { tipe } : {}),
    },
    include: {
      mapel: true,
      kelas: true,
      guru: true,
      // Metadata saja; isi berkas (data) tidak pernah diambil di daftar.
      berkas: { select: { id: true, nama: true, ukuran: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <h1 className="text-xl font-bold text-white">Materi Pembelajaran</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Materi dari guru untuk kelasmu. Cari berdasarkan judul atau tipe.
      </p>

      <Card title={`Semua Materi (${materi.length})`}>
        <form method="get" className="mb-4 flex flex-wrap gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Cari judul materi..."
            className="min-w-48 flex-1 rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-teal-500"
          />
          <select
            name="tipe"
            defaultValue={tipe}
            className="rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-100 outline-none focus:border-teal-500"
          >
            <option value="">Semua tipe</option>
            <option value="TEKS">Teks</option>
            <option value="VIDEO">Video</option>
            <option value="DOKUMEN">Dokumen</option>
            <option value="LINK">Tautan</option>
          </select>
          <button
            type="submit"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            Cari
          </button>
        </form>

        {materi.length === 0 ? (
          <EmptyState
            message={
              q || tipe
                ? "Tidak ada materi yang cocok. Coba kata kunci lain."
                : "Belum ada materi untuk kelasmu."
            }
          />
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
                guru: { name: string };
                berkas: { id: string; nama: string; ukuran: number } | null;
              }) => (
                <article key={m.id} className="rounded-lg border border-white/10 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-white">{m.judul}</h2>
                      <p className="mt-0.5 text-xs text-teal-300/80">
                        {m.mapel.nama} • {m.kelas.name} • {m.guru.name} •{" "}
                        {new Date(m.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <Badge tone="blue">{m.tipe}</Badge>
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
                      Buka materi →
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
                </article>
              ),
            )}
          </div>
        )}
      </Card>
    </>
  );
}
