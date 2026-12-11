import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROLES, ROLE_LABEL } from "@/lib/constants";
import type { SearchParams } from "@/lib/params";
import { Card, Badge, EmptyState, StatCard } from "@/components/ui";
import { Flash, FormField, FormSelect, SubmitButton } from "@/components/form";
import {
  createPaket,
  togglePaket,
  createSekolah,
  toggleSekolah,
} from "@/app/actions-pengembangan";

export default async function OkusDashboard(props: { searchParams: SearchParams }) {
  const session = await requireRole("OKUS");
  const params = await props.searchParams;

  const [totalUser, perRole, paket, sekolah, logs, totalKelas, totalTugas] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
      prisma.paket.findMany({
        include: { _count: { select: { sekolah: true } } },
        orderBy: { harga: "asc" },
      }),
      prisma.sekolah.findMany({ include: { paket: true }, orderBy: { createdAt: "desc" } }),
      prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
      prisma.kelas.count(),
      prisma.tugas.count(),
    ]);

  const jumlahRole = new Map<string, number>(
    perRole.map((r: { role: string; _count: { _all: number } }) => [r.role, r._count._all]),
  );

  return (
    <>
      <h1 className="text-xl font-bold text-white">Dashboard Operator Platform</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Selamat datang, {session.name}. Kelola paket langganan dan sekolah pelanggan.
      </p>

      <Flash sukses={params.sukses} error={params.error} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Pengguna" value={totalUser} tone="blue" />
        <StatCard label="Sekolah Terdaftar" value={sekolah.length} tone="emerald" />
        <StatCard label="Total Kelas" value={totalKelas} tone="violet" />
        <StatCard label="Total Tugas" value={totalTugas} tone="amber" />
      </div>

      <Card title="Pengguna per Role">
        <div className="flex flex-wrap gap-2">
          {ROLES.map((role) => (
            <Badge key={role} tone="blue">
              {ROLE_LABEL[role]}: {jumlahRole.get(role) ?? 0}
            </Badge>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Tambah Paket Langganan">
          <form action={createPaket} className="grid gap-4 sm:grid-cols-2">
            <FormField label="Nama Paket" name="nama" placeholder="Contoh: Pro" />
            <FormField label="Harga / bulan (Rp)" name="harga" type="number" placeholder="150000" />
            <FormField label="Maks. Sekolah" name="maxSekolah" type="number" placeholder="1" />
            <FormField label="Maks. User" name="maxUser" type="number" placeholder="500" />
            <div className="sm:col-span-2">
              <FormField label="Fitur (pisahkan koma)" name="fitur" required={false} placeholder="Materi, Asesmen, Laporan nilai" />
            </div>
            <div className="sm:col-span-2">
              <SubmitButton label="Tambah Paket" />
            </div>
          </form>
        </Card>

        <Card title="Daftarkan Sekolah">
          <form action={createSekolah} className="grid gap-4 sm:grid-cols-2">
            <FormField label="Nama Sekolah" name="nama" placeholder="Contoh: SMK Nusantara" />
            <FormField label="NPSN" name="npsn" required={false} />
            <FormField label="Email Sekolah" name="email" type="email" required={false} />
            <FormSelect
              label="Paket"
              name="paketId"
              required={false}
              options={[
                { value: "", label: "-- Tanpa paket --" },
                ...paket.map((p: { id: string; nama: string }) => ({ value: p.id, label: p.nama })),
              ]}
            />
            <div className="sm:col-span-2">
              <FormField label="Alamat" name="alamat" required={false} />
            </div>
            <div className="sm:col-span-2">
              <SubmitButton label="Daftarkan Sekolah" />
            </div>
          </form>
        </Card>
      </div>

      <Card title={`Paket Langganan (${paket.length})`}>
        {paket.length === 0 ? (
          <EmptyState message="Belum ada paket. Tambahkan paket pertama di atas." />
        ) : (
          <div className="space-y-3">
            {paket.map(
              (p: {
                id: string; nama: string; harga: number; maxSekolah: number;
                maxUser: number; fitur: string; isActive: boolean;
                _count: { sekolah: number };
              }) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {p.nama}{" "}
                      <span className="font-normal text-teal-300/80">
                        • Rp{p.harga.toLocaleString("id-ID")}/bulan
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-teal-300/80">
                      Maks {p.maxSekolah} sekolah • {p.maxUser} user • {p._count.sekolah} sekolah memakai
                      {p.fitur ? ` • ${p.fitur}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={p.isActive ? "green" : "red"}>{p.isActive ? "Aktif" : "Nonaktif"}</Badge>
                    <form action={togglePaket}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className="rounded-md border border-slate-600 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800">
                        {p.isActive ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </form>
                  </div>
                </div>
              ),
            )}
          </div>
        )}
      </Card>

      <Card title={`Sekolah Pelanggan (${sekolah.length})`}>
        {sekolah.length === 0 ? (
          <EmptyState message="Belum ada sekolah terdaftar." />
        ) : (
          <div className="space-y-3">
            {sekolah.map(
              (s: {
                id: string; nama: string; npsn: string | null; email: string | null;
                isActive: boolean; paket: { nama: string } | null;
              }) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{s.nama}</p>
                    <p className="mt-0.5 text-xs text-teal-300/80">
                      {s.paket ? `Paket ${s.paket.nama}` : "Tanpa paket"}
                      {s.npsn ? ` • NPSN ${s.npsn}` : ""}
                      {s.email ? ` • ${s.email}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={s.isActive ? "green" : "red"}>{s.isActive ? "Aktif" : "Nonaktif"}</Badge>
                    <form action={toggleSekolah}>
                      <input type="hidden" name="id" value={s.id} />
                      <button type="submit" className="rounded-md border border-slate-600 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800">
                        {s.isActive ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </form>
                  </div>
                </div>
              ),
            )}
          </div>
        )}
      </Card>

      <Card title="Aktivitas Terakhir">
        {logs.length === 0 ? (
          <EmptyState message="Belum ada aktivitas operator tercatat." />
        ) : (
          <ul className="space-y-2">
            {logs.map(
              (log: { id: string; actor: string; aksi: string; detail: string | null; createdAt: Date }) => (
                <li key={log.id} className="rounded-lg border border-white/10 px-3 py-2 text-sm">
                  <span className="font-medium text-white">{log.actor}</span>{" "}
                  <span className="text-teal-200">{log.detail ?? log.aksi}</span>{" "}
                  <span className="text-xs text-teal-300/70">
                    • {new Date(log.createdAt).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </li>
              ),
            )}
          </ul>
        )}
      </Card>
    </>
  );
}
