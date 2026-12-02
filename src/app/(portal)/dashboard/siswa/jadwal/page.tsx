import { requireRole } from "@/lib/auth";
import { Card } from "@/components/ui";
import { JadwalTable } from "@/components/views";

export default async function SiswaJadwalPage() {
  const session = await requireRole("SISWA");
  return (
    <>
      <h1 className="text-xl font-bold text-white">Jadwal Pelajaran</h1>
      <p className="-mt-3 text-sm text-teal-300/80">Jadwal mingguan kelas Anda.</p>
      <Card title="Jadwal Mingguan">
        <JadwalTable scope="siswa" id={session.userId} />
      </Card>
    </>
  );
}
