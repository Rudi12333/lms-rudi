"use client";

import { useActionState } from "react";
import { Badge, Card, StatCard } from "@/components/ui";
import { importPenggunaCsv, type ImportState } from "./actions";

const STATE_AWAL: ImportState = {
  status: "idle",
  total: 0,
  berhasil: 0,
  dilewati: 0,
  gagal: 0,
  sukses: [],
  masalah: [],
};

export function ImportForm() {
  const [state, formAction, pending] = useActionState(
    importPenggunaCsv,
    STATE_AWAL,
  );

  return (
    <>
      <Card
        title="Unggah File CSV"
        desc="Maksimal 1 MB dan 500 baris data per import. Baris yang bermasalah dilewati, baris lain tetap diproses."
      >
        <form action={formAction} className="grid gap-4">
          <div>
            <label
              htmlFor="file"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              File CSV pengguna
            </label>
            <input
              id="file"
              name="file"
              type="file"
              accept=".csv,text/csv"
              required
              className="w-full rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-100 outline-none transition file:mr-3 file:rounded-md file:border-0 file:bg-teal-600 file:px-3 file:py-1 file:text-sm file:font-medium file:text-white hover:file:bg-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-500 active:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "Mengimpor..." : "Import Pengguna"}
            </button>
          </div>
        </form>
      </Card>

      {state.status === "error" && state.pesan ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-rose-800/80 bg-rose-950/60 px-4 py-3 text-sm text-rose-200"
        >
          <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-rose-400" />
          <span>{state.pesan}</span>
        </div>
      ) : null}

      {state.status === "selesai" ? (
        <Card
          title="Laporan Hasil Import"
          desc={state.namaFile ? `File: ${state.namaFile}` : undefined}
        >
          <div className="grid gap-4">
            {state.pesan ? (
              <p className="text-sm text-slate-200">{state.pesan}</p>
            ) : null}

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Total Baris" value={state.total} />
              <StatCard label="Berhasil" value={state.berhasil} tone="emerald" />
              <StatCard label="Dilewati" value={state.dilewati} tone="amber" />
              <StatCard label="Gagal" value={state.gagal} tone="rose" />
            </div>

            {state.masalah.length > 0 ? (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-100">
                  Baris Bermasalah ({state.masalah.length})
                </h3>
                <div className="max-h-80 overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-xs text-teal-300/80">
                        <th className="py-2 pr-3">Baris</th>
                        <th className="py-2 pr-3">Nama/Email</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2">Alasan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {state.masalah.map((m) => (
                        <tr key={`${m.baris}-${m.identitas}`}>
                          <td className="py-2 pr-3 text-slate-300">{m.baris}</td>
                          <td className="py-2 pr-3 text-teal-200">{m.identitas}</td>
                          <td className="py-2 pr-3">
                            <Badge tone={m.jenis === "dilewati" ? "amber" : "red"}>
                              {m.jenis === "dilewati" ? "Dilewati" : "Gagal"}
                            </Badge>
                          </td>
                          <td className="py-2 text-slate-300">{m.alasan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {state.sukses.length > 0 ? (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-100">
                  Berhasil Dibuat ({state.sukses.length})
                </h3>
                <div className="max-h-80 overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-xs text-teal-300/80">
                        <th className="py-2 pr-3">Baris</th>
                        <th className="py-2 pr-3">Nama</th>
                        <th className="py-2 pr-3">Email</th>
                        <th className="py-2 pr-3">Role</th>
                        <th className="py-2">Kelas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {state.sukses.map((s) => (
                        <tr key={`${s.baris}-${s.email}`}>
                          <td className="py-2 pr-3 text-slate-300">{s.baris}</td>
                          <td className="py-2 pr-3 font-medium text-white">
                            {s.nama}
                          </td>
                          <td className="py-2 pr-3 text-teal-200">{s.email}</td>
                          <td className="py-2 pr-3">
                            <Badge tone={s.role === "SISWA" ? "slate" : "blue"}>
                              {s.role}
                            </Badge>
                          </td>
                          <td className="py-2 text-slate-300">{s.kelas ?? "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>
        </Card>
      ) : null}
    </>
  );
}
