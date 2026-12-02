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
      className={`rounded-lg px-4 py-3 text-sm ${error ? "border border-coral-500/30 bg-coral-500/10 text-coral-300" : "border border-teal-500/30 bg-teal-500/10 text-teal-200"
        }`}
    >
      {err ?? ok}
    </div>
  );
}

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
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-teal-200">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-brand-light/60 focus:ring-2 focus:ring-brand/20"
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
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-teal-200">
        {label}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-brand-light/60 focus:ring-2 focus:ring-brand/20"
      >
        {defaultValue ? null : (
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
  return (
    <button
      type="submit"
      className="glow-hover rounded-lg bg-gradient-to-r from-brand to-brand-light px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60"
    >
      {label}
    </button>
  );
}
