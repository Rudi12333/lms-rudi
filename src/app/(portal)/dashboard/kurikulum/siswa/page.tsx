import { requireRole } from "@/lib/auth";
import { Card } from "@/components/ui";
import { SiswaTable } from "@/components/views";

export default async function KurikulumSiswaPage() {
  await requireRole("KURIKULUM");
  return (
    <>
      <h1 className="text-xl font-bold text-white">Data Siswa</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Rekap siswa dan rata-rata nilai untuk keperluan kurikulum.
      </p>
      <Card title="Daftar Siswa">
        <SiswaTable />
      </Card>
    </>
  );
}
