import { requireRole } from "@/lib/auth";

export default async function OkusDashboard() {
  const session = await requireRole("OKUS");

  return (
    <>
      <h1 className="text-xl font-bold text-white">Dashboard Operator Platform</h1>
      <p className="-mt-3 text-sm text-teal-300/80">
        Selamat datang, {session.name}. Dashboard operator platform belum tersedia.
      </p>
    </>
  );
}
