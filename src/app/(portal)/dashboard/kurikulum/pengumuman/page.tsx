import { requireRole } from "@/lib/auth";
import { Card } from "@/components/ui";
import { Flash, FormField, FormSelect, SubmitButton } from "@/components/form";
import { createPengumuman } from "@/app/actions";
import { PengumumanList } from "@/components/views";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function KurikulumPengumumanPage(props: { searchParams: SearchParams }) {
  const session = await requireRole("KURIKULUM");
  const params = await props.searchParams;

  return (
    <>
      <h1 className="text-xl font-bold text-white">Pengumuman</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Informasi terkait kurikulum dan JPM untuk warga sekolah.
      </p>

      <Flash
        sukses={typeof params.sukses === "string" ? params.sukses : undefined}
        error={typeof params.error === "string" ? params.error : undefined}
      />

      <Card title="Buat Pengumuman">
        <form action={createPengumuman} className="space-y-4">
          <FormField label="Judul" name="judul" placeholder="Judul pengumuman" />
          <div>
            <label htmlFor="isi" className="mb-1 block text-sm font-medium text-teal-100">
              Isi Pengumuman
            </label>
            <textarea
              id="isi"
              name="isi"
              rows={4}
              required
              placeholder="Tulis isi pengumuman..."
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-brand-light focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <FormSelect
            label="Ditujukan Untuk"
            name="audience"
            options={[
              { value: "SEMUA", label: "Semua warga sekolah" },
              { value: "GURU", label: "Guru saja" },
              { value: "SISWA", label: "Siswa saja" },
            ]}
          />
          <SubmitButton label="Terbitkan" />
        </form>
      </Card>

      <Card title="Daftar Pengumuman">
        <PengumumanList role="KURIKULUM" userId={session.userId} canDelete={true} />
      </Card>
    </>
  );
}
