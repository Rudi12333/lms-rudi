import type { ReactNode } from "react";

export type UserOpsi = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  /** Nama kelas bila siswa sudah terdaftar di kelas lain pada TA yang sama. */
  kelasLain?: string;
};

/**
 * Daftar pilih banyak user (checkbox) untuk dipakai di dalam form batch.
 * `name` akan mengirim banyak nilai sekaligus (satu per checkbox tercentang).
 */
export function CheckboxUserList({
  name,
  options,
  selected,
  kosong = "Belum ada pilihan lain.",
}: {
  name: string;
  options: UserOpsi[];
  selected: Set<string>;
  kosong?: string;
}) {
  if (options.length === 0) {
    return (
      <p className="rounded-lg border-dashed border-white/15 bg-white/5 px-3 py-4 text-xs text-teal-300/80">
        {kosong}
      </p>
    );
  }

  return (
    <ul className="max-h-72 space-y-1 overflow-y-auto rounded-lg border-white/10 bg-mid/60 p-2">
      {options.map((o) => (
        <li key={o.id}>
          <label className="flex cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-white/5">
            <input
              type="checkbox"
              name={name}
              value={o.id}
              defaultChecked={selected.has(o.id)}
              className="mt-1 h-4 w-4 shrink-0 rounded border-white/15 accent-teal-500"
            />
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="truncate font-medium text-white">{o.name}</span>
                {!o.isActive ? (
                  <span className="rounded-full bg-coral-500/15 px-1.5 py-0.5 text-[10px] font-medium text-coral-300">
                    Nonaktif
                  </span>
                ) : null}
                {o.kelasLain ? (
                  <span className="rounded-full bg-sand-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sand-300">
                    Ada di {o.kelasLain}
                  </span>
                ) : null}
              </span>
              <span className="block truncate text-xs text-teal-300/80">{o.email}</span>
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-xs font-semibold tracking-wide text-teal-300/80 uppercase">
      {children}
    </h3>
  );
}
