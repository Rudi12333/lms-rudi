"use client";

import { useFormStatus } from "react-dom";

export function Flash({
  sukses,
  error,
}: {
  sukses?: string | string[] | undefined;
  error?: string | string[] | undefined;
}) {
  const toStr = (v: string | string[] | undefined): string | undefined =>
    typeof v === "string" ? v : Array.isArray(v) ? v[0] : undefined;
  const ok = toStr(sukses);
  const err = toStr(error);
  if (!ok && !err) return null;
  return (
    <div
      role="status"
      className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm ${
        err
          ? "border-rose-800/80 bg-rose-950/60 text-rose-200"
          : "border-emerald-800/80 bg-emerald-950/60 text-emerald-200"
      }`}
    >
      <span
        aria-hidden
        className={`h-2 w-2 shrink-0 rounded-full ${
          err ? "bg-rose-400" : "bg-emerald-400"
        }`}
      />
      <span>{err ?? ok}</span>
    </div>
  );
}

const CONTROL_CLASS =
  "w-full rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20";

export function FormField({
  label,
  name,
  type = "text",
  required = true,
  placeholder,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-xs font-medium text-slate-300">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className={CONTROL_CLASS}
      />
    </div>
  );
}

export function FormSelect({
  label,
  name,
  options,
  required = true,
  defaultValue,
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  required?: boolean;
  /** Nilai yang terpilih saat render. Kosongkan "" agar tampil "-- Pilih --". */
  defaultValue?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-xs font-medium text-slate-300">
        {label}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        className={CONTROL_CLASS}
      >
        {defaultValue || options.some((o) => o.value === "") ? null : (
          <option value="" disabled>
            -- Pilih --
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-500 active:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Menyimpan..." : label}
    </button>
  );
}
