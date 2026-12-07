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
    <section className="rounded-xl border border-slate-800 bg-[#161c24] shadow-sm">
      {title ? (
        <header className="border-b border-slate-800 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
          {desc ? <p className="mt-0.5 text-xs text-slate-400">{desc}</p> : null}
        </header>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  );
}

const STAT_ACCENT: Record<string, string> = {
  emerald: "border-l-emerald-500",
  blue: "border-l-sky-500",
  amber: "border-l-amber-500",
  violet: "border-l-indigo-400",
  rose: "border-l-rose-500",
};

export function StatCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: string;
}) {
  const accent = tone && STAT_ACCENT[tone] ? `border-l-2 ${STAT_ACCENT[tone]}` : "";
  return (
    <div
      className={`rounded-xl border border-slate-800 bg-[#161c24] px-4 py-4 shadow-sm ${accent}`}
    >
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="tabular-nums mt-1.5 text-2xl font-bold tracking-tight text-slate-50">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-slate-400">{hint}</p> : null}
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
    slate: "bg-slate-800 text-slate-300 border border-slate-700",
    green: "bg-emerald-950/80 text-emerald-300 border border-emerald-800/70",
    red: "bg-rose-950/80 text-rose-300 border border-rose-800/70",
    amber: "bg-amber-950/80 text-amber-300 border border-amber-800/70",
    blue: "bg-teal-950/80 text-teal-300 border border-teal-800/70",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-700/80 bg-slate-900/50 px-4 py-8 text-center text-sm text-slate-400">
      {message}
    </div>
  );
}
