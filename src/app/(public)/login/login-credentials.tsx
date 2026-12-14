"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const INPUT_CLASS =
  "w-full rounded-lg border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition placeholder:text-teal-300/80 focus:border-brand-light/60 focus:bg-white/8 focus:ring-2 focus:ring-brand-light/20";

/**
 * Formulir kredensial (email + password) yang dipakai bersama oleh halaman
 * login peran umum (/login) dan halaman login siswa (/login/siswa).
 *
 * State email dimiliki oleh parent lewat `email` + `onEmailChange` supaya
 * pemilih kelas siswa bisa mengisi email siswa tanpa membuat form ulang.
 */
export default function LoginCredentials({
  email,
  onEmailChange,
  password,
  onPasswordChange,
  demo = [],
  demoJudul = "Akun Demo",
  demoKeterangan,
}: {
  email: string;
  onEmailChange: (v: string) => void;
  password: string;
  onPasswordChange: (v: string) => void;
  demo?: { key: string; label: string; email: string }[];
  demoJudul?: string;
  demoKeterangan?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function isiDemo(demoEmail: string) {
    onEmailChange(demoEmail);
    onPasswordChange("password123");
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const contentType = res.headers.get("content-type") ?? "";
      const data = contentType.includes("application/json")
        ? ((await res.json()) as {
            ok: boolean;
            message?: string;
            redirect?: string;
          })
        : { ok: false, message: `Server mengembalikan status ${res.status}.` };

      if (!res.ok || !data.ok) {
        setError(data.message ?? "Gagal masuk. Silakan coba lagi.");
        return;
      }

      router.push(data.redirect ?? "/dashboard");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium text-teal-200"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="nama@sekolah.id"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-medium text-teal-200"
          >
            Password
          </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="••••••••"
              className={INPUT_CLASS}
            />
        </div>

        {error ? (
          <p className="rounded-lg border border-coral-500/30 bg-coral-500/10 px-3 py-2 text-sm text-coral-300">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="glow-hover w-full rounded-lg bg-gradient-to-r from-brand to-brand-light py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Memproses..." : "Masuk"}
        </button>
      </form>

      {demo.length > 0 ? (
        <div className="hairline-top glass rounded-2xl p-5">
          <p className="mb-3 text-xs font-semibold tracking-wide text-teal-200 uppercase">
            {demoJudul}
          </p>
          <div className="grid grid-cols-1 gap-2">
            {demo.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => isiDemo(d.email)}
                className="flex items-center justify-between rounded-lg border-white/10 bg-white/5 px-3 py-2 text-left text-sm text-teal-100 transition hover:border-brand-light/40 hover:bg-white/10"
              >
                <span className="font-medium text-white">{d.label}</span>
                <span className="text-right text-xs break-all text-teal-300/70">
                  {d.email}
                </span>
              </button>
            ))}
          </div>
          {demoKeterangan ? (
            <p className="mt-3 text-xs text-teal-300/70">{demoKeterangan}</p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
