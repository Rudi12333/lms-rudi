"use client";

import { useMemo, useState } from "react";

export type OpsiKelas = {
  id: string;
  name: string;
  tingkat: string;
  jurusan: string;
  siswa: { name: string; email: string }[];
};

/**
 * "Tingkat" dan "Jurusan" digabung menjadi satu pilihan kelas, karena
 * kombinasi keduanya itulah yang benar-benar menentukan kelas dan anggota
 * siswanya. Demo ini melanjutkan ke form kredensial di atas.
 */
export default function LoginSiswa({
  kelas,
  onPick,
}: {
  kelas: OpsiKelas[];
  onPick: (email: string) => void;
}) {
  const [kelasId, setKelasId] = useState("");

  // Kelas dikelompokkan per tingkat supaya tetap mudah dinavigasi meskipun
  // sekolah sudah punya banyak kelas.
  const perTingkat = useMemo(() => {
    const map = new Map<string, OpsiKelas[]>();
    for (const k of kelas) {
      const list = map.get(k.tingkat) ?? [];
      list.push(k);
      map.set(k.tingkat, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], "id"));
  }, [kelas]);

  const kelasTerpilih = kelas.find((k) => k.id === kelasId) ?? null;

  return (
    <div className="hairline-top glass rounded-2xl p-5">
      <p className="text-xs font-semibold tracking-wide text-soft uppercase">
        Masuk sebagai siswa
      </p>
      <p className="mt-1 text-xs text-teal-300/70">
        Pilih kelasmu, lalu klik namamu untuk mengisi form login.
      </p>

      {kelas.length === 0 ? (
        <p className="mt-3 rounded-lg border border-dashed border-white/15 bg-white/5 px-3 py-4 text-xs text-teal-300/70">
          Belum ada data kelas. Hubungi admin.
        </p>
      ) : (
        <>
          <div className="mt-3">
            <label
              htmlFor="pilih-kelas"
              className="mb-1 block text-sm font-medium text-teal-200"
            >
              Kelas
            </label>
            <select
              id="pilih-kelas"
              value={kelasId}
              onChange={(e) => setKelasId(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-brand-light/60 focus:ring-2 focus:ring-brand-light/20"
            >
              <option value="">Pilih kelas...</option>
              {perTingkat.map(([tingkat, list]) => (
                <optgroup key={tingkat} label={`Kelas ${tingkat}`}>
                  {list.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name}
                      {k.jurusan ? ` - ${k.jurusan}` : ""}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="mt-4">
            {kelasId === "" ? (
              <p className="rounded-lg border border-dashed border-white/15 bg-white/5 px-3 py-4 text-xs text-teal-300/70">
                Pilih kelas di atas untuk melihat daftar siswa.
              </p>
            ) : (
              (() => {
                const k = kelasTerpilih!;
                return (
                  <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-white">{k.name}</span>
                      {k.jurusan ? (
                        <span className="rounded-full bg-brand-light/15 px-2 py-0.5 text-[11px] font-medium text-teal-100">
                          {k.jurusan}
                        </span>
                      ) : null}
                      <span className="text-xs text-teal-300/70">Tingkat {k.tingkat}</span>
                    </div>

                    {k.siswa.length === 0 ? (
                      <p className="mt-1 text-xs text-teal-300/70">
                        Belum ada siswa di kelas ini.
                      </p>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {k.siswa.map((s) => (
                          <button
                            key={s.email}
                            type="button"
                            onClick={() => onPick(s.email)}
                            className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-teal-100 transition hover:border-brand-light/40 hover:bg-brand-light/10 hover:text-white"
                          >
                            {s.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </div>
        </>
      )}
    </div>
  );
}
