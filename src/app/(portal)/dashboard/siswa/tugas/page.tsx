import type { Prisma } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, Badge, EmptyState } from "@/components/ui";
import { Flash, SubmitButton } from "@/components/form";
import { submitTugas, deletePengumpulan } from "@/app/actions";
import { pick, type SearchParams } from "@/lib/params";
import { ACCEPT_BERKAS, formatUkuranBerkas, KETERANGAN_BERKAS } from "@/lib/berkas";

const INPUT_CLASS =
  "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-brand-light focus:ring-2 focus:ring-brand/20";

type TugasItem = Prisma.TugasGetPayload<{
  include: {
    mapel: true;
    kelas: true;
    // Metadata berkas saja; isi berkas (data) tidak pernah diambil di daftar.
    pengumpulan: { include: { berkas: { select: { id: true; nama: true; ukuran: true } } } };
  };
}>;

function fmt(d: Date | null | undefined) {
  if (!d) return "-";
  return new Date(d).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TugasCard({ t, now }: { t: TugasItem; now: Date }) {
  const p = t.pengumpulan[0];
  const lewat = now > t.deadline;
  const terlambat = p ? p.submittedAt > t.deadline : false;
  const sisaHari = Math.ceil((t.deadline.getTime() - now.getTime()) / 86_400_000);

  return (
    <div className="rounded-lg border border-white/10 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">{t.judul}</p>
          <p className="mt-0.5 text-xs text-teal-300/80">
            {t.mapel.nama} • {t.kelas.name} • Deadline {fmt(t.deadline)}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {!p ? (
            lewat ? (
              <Badge tone="red">Lewat batas waktu</Badge>
            ) : (
              <Badge tone={sisaHari <= 1 ? "amber" : "blue"}>
                {sisaHari <= 0 ? "Berakhir hari ini" : `${sisaHari} hari lagi`}
              </Badge>
            )
          ) : (
            <>
              <Badge tone={terlambat ? "red" : "green"}>
                {terlambat ? "Terlambat" : "Tepat waktu"}
              </Badge>
              {p.nilaiTugas !== null ? (
                <Badge tone="green">Nilai {p.nilaiTugas}</Badge>
              ) : (
                <Badge tone="amber">Menunggu nilai</Badge>
              )}
            </>
          )}
        </div>
      </div>

      <p className="mt-2 text-sm whitespace-pre-line text-teal-200">{t.deskripsi}</p>

      {p ? (
        <div className="mt-3 space-y-1 rounded-lg bg-white/5 px-3 py-2 text-xs text-teal-200">
          <p>Dikumpulkan {fmt(p.submittedAt)}</p>
          {p.fileUrl ? (
            <p className="truncate">
              Tautan:{" "}
              <a
                href={p.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-light hover:underline"
              >
                {p.fileUrl}
              </a>
            </p>
          ) : null}
          {p.berkas ? (
            <p>
              Berkas:{" "}
              <a
                href={`/api/berkas/${p.berkas.id}`}
                className="text-brand-light hover:underline"
              >
                Unduh berkas ({p.berkas.nama}, {formatUkuranBerkas(p.berkas.ukuran)})
              </a>
            </p>
          ) : null}
          {p.catatan ? <p>Catatan Anda: {p.catatan}</p> : null}
          {p.feedback ? (
            <p className="font-medium text-white">Komentar guru: {p.feedback}</p>
          ) : null}
        </div>
      ) : null}

      <form action={submitTugas} className="mt-3 grid gap-3 sm:grid-cols-2">
        <input type="hidden" name="tugasId" value={t.id} />
        <div>
          <label
            htmlFor={`link-${t.id}`}
            className="mb-1 block text-xs font-medium text-teal-100"
          >
            Tautan pekerjaan (Google Drive, dll.)
          </label>
          <input
            id={`link-${t.id}`}
            name="link"
            type="url"
            placeholder="https://..."
            defaultValue={p?.fileUrl ?? ""}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label
            htmlFor={`catatan-${t.id}`}
            className="mb-1 block text-xs font-medium text-teal-100"
          >
            Catatan untuk guru
          </label>
          <input
            id={`catatan-${t.id}`}
            name="catatan"
            type="text"
            maxLength={500}
            defaultValue={p?.catatan ?? ""}
            className={INPUT_CLASS}
          />
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor={`berkas-${t.id}`}
            className="mb-1 block text-xs font-medium text-teal-100"
          >
            Unggah berkas pekerjaan (opsional)
          </label>
          <input
            id={`berkas-${t.id}`}
            name="berkas"
            type="file"
            accept={ACCEPT_BERKAS}
            className={`${INPUT_CLASS} file:mr-3 file:rounded-md file:border-0 file:bg-teal-600 file:px-3 file:py-1 file:text-xs file:font-medium file:text-white hover:file:bg-teal-500`}
          />
          <p className="mt-1 text-xs text-teal-300/70">
            {KETERANGAN_BERKAS}
            {p?.berkas
              ? " Mengunggah berkas baru akan menggantikan berkas sebelumnya; tanpa berkas baru, berkas lama dipertahankan."
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <SubmitButton label={p ? "Kumpulkan Ulang" : "Kumpulkan"} />
          {p ? (
            <p className="text-xs text-teal-300/80">
              Mengumpulkan ulang akan menghapus nilai dan komentar sebelumnya.
            </p>
          ) : null}
        </div>
      </form>

      {p && p.nilaiTugas === null ? (
        <form action={deletePengumpulan} className="mt-2">
          <input type="hidden" name="id" value={p.id} />
          <button
            type="submit"
            className="rounded-md border border-coral-500/40 px-2.5 py-1 text-xs text-coral-300 hover:bg-coral-500/10"
          >
            Tarik Pengumpulan
          </button>
        </form>
      ) : null}
    </div>
  );
}

export default async function SiswaTugasPage(props: { searchParams: SearchParams }) {
  const session = await requireRole("SISWA");
  const params = await props.searchParams;

  const tugas = await prisma.tugas.findMany({
    where: { kelas: { anggota: { some: { siswaId: session.userId } } } },
    include: {
      mapel: true,
      kelas: true,
      pengumpulan: {
        where: { siswaId: session.userId },
        include: { berkas: { select: { id: true, nama: true, ukuran: true } } },
      },
    },
    orderBy: { deadline: "asc" },
  });

  const now = new Date();
  const belum = tugas.filter((t) => t.pengumpulan.length === 0);
  const sudah = tugas.filter((t) => t.pengumpulan.length > 0);

  return (
    <>
      <h1 className="text-xl font-bold text-white">Tugas Saya</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Kumpulkan tugas dengan menyertakan tautan pekerjaan, unggahan berkas, dan/atau catatan.
      </p>

      <Flash sukses={pick(params.sukses)} error={pick(params.error)} />

      <Card title={`Belum Dikumpulkan (${belum.length})`} desc="Diurutkan dari deadline terdekat">
        {belum.length === 0 ? (
          <EmptyState message="Tidak ada tugas yang menunggu. Kerja bagus!" />
        ) : (
          <div className="space-y-4">
            {belum.map((t) => (
              <TugasCard key={t.id} t={t} now={now} />
            ))}
          </div>
        )}
      </Card>

      <Card title={`Sudah Dikumpulkan (${sudah.length})`}>
        {sudah.length === 0 ? (
          <EmptyState message="Belum ada tugas yang dikumpulkan." />
        ) : (
          <div className="space-y-4">
            {sudah.map((t) => (
              <TugasCard key={t.id} t={t} now={now} />
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
