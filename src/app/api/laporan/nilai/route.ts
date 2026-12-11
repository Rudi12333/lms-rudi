import { getActiveSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function csvCell(value: string | number | null | undefined) {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

/**
 * Unduh rekap nilai sebagai CSV.
 * ADMIN/KEPSEK/KURIKULUM: semua nilai. GURU: hanya nilai yang ia berikan.
 */
export async function GET() {
  const session = await getActiveSession();
  if (!session) {
    return new Response("Belum login", { status: 401 });
  }
  if (!["ADMIN", "KEPSEK", "KURIKULUM", "GURU"].includes(session.role)) {
    return new Response("Tidak diizinkan", { status: 403 });
  }

  const nilai = await prisma.nilai.findMany({
    where: session.role === "GURU" ? { guruId: session.userId } : {},
    include: { siswa: true, guru: true },
    orderBy: [{ kelas: "asc" }, { mapel: "asc" }, { siswa: { name: "asc" } }],
  });

  const header = [
    "Nama Siswa",
    "Email Siswa",
    "Kelas",
    "Mata Pelajaran",
    "Semester",
    "Nilai Akhir",
    "Predikat",
    "Guru",
    "Catatan",
  ];
  const rows = nilai.map(
    (n: {
      kelas: string;
      mapel: string;
      semester: string;
      nilaiAkhir: number;
      predikat: string;
      catatan: string | null;
      siswa: { name: string; email: string };
      guru: { name: string };
    }) =>
      [
        n.siswa.name,
        n.siswa.email,
        n.kelas,
        n.mapel,
        n.semester,
        n.nilaiAkhir,
        n.predikat,
        n.guru.name,
        n.catatan,
      ]
        .map(csvCell)
        .join(";"),
  );

  // BOM agar Excel membaca UTF-8 (nama beraksen) dengan benar.
  const csv = "﻿" + [header.map(csvCell).join(";"), ...rows].join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="rekap-nilai.csv"',
    },
  });
}
