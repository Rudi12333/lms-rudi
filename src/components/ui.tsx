export function Card({
  title,
  desc,
  children,
}: {
  title?: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="hairline-top glass rounded-xl">
      {title ? (
        <header className="border-b border-white/10 px-5 py-4">
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {desc ? <p className="mt-0.5 text-xs text-soft/80">{desc}</p> : null}
        </header>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: string;
}) {
  return (
    <div className="hairline-top glass rounded-xl p-5">
      <p className="text-xs font-medium tracking-wide text-soft/70 uppercase">{label}</p>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
      {hint ? <p className="mt-1 text-xs text-soft/80">{hint}</p> : null}
    </div>
  );
}

export function Badge({
  children,
  tone = "slate",
}: {
  children: React.ReactNode;
  tone?: "slate" | "green" | "red" | "amber" | "blue";
}) {
  const tones: Record<string, string> = {
    slate: "bg-slate-500/20 text-slate-200 ring-1 ring-slate-400/25",
    green: "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/30",
    red: "bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/30",
    amber: "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/30",
    blue: "bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/30",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-white/15 bg-white/5 px-4 py-10 text-center text-sm text-soft/80">
      {message}
    </div>
  );
}
