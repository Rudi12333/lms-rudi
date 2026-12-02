"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

/**
 * Pengaturan kelas oleh ADMIN.
 *
 * Admin dapat, untuk setiap kelas:
 *  - mengubah data kelas (nama, tingkat, tahun ajaran, wali kelas)
 *  - menentukan daftar siswa anggota kelas
 *  - menentukan daftar guru pengampu yang mengajar di kelas tersebut
 *
 * Allocated pages: /dashboard/admin/kelas
 */

const TARGET = "/dashboard/admin/kelas";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function list(formData: FormData, key: string) {
  return formData
    .getAll(key)
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean);
}

function err(pesan: string): never {
  redirect(`${TARGET}?error=${encodeURIComponent(pesan)}`);
}

function ok(pesan: string, ekstra = ""): never {
  redirect(`${TARGET}?sukses=${encodeURIComponent(pesan)}${ekstra}`);
}

/* ------------------------------------------------------------------ */
/*  Info kelas                                                         */
/* ------------------------------------------------------------------ */

const infoSchema = z.object({
  kelasId: z.string().min(1, "Kelas tidak valid"),
  name: z.string().min(2, "Nama kelas minimal 2 karakter"),
  tingkat: z.string().min(1, "Tingkat wajib diisi"),
  jurusan: z.string().optional(),
  tahunAjaran: z.string().min(4, "Tahun ajaran tidak valid"),
  waliKelasId: z.string().optional(),
});

export async function updateKelasInfo(formData: FormData) {
  await requireRole("ADMIN");

  const parsed = infoSchema.safeParse({
    kelasId: str(formData, "kelasId"),
    name: str(formData, "name"),
    tingkat: str(formData, "tingkat"),
    jurusan: str(formData, "jurusan").toUpperCase() || undefined,
    tahunAjaran: str(formData, "tahunAjaran"),
    waliKelasId: str(formData, "waliKelasId") || undefined,
  });
  if (!parsed.success) {
    err(parsed.error.issues[0]?.message ?? "Data kelas tidak valid");
  }

  const data = parsed.data;
  const kelas = await prisma.kelas.findUnique({ where: { id: data.kelasId } });
  if (!kelas) err("Kelas tidak ditemukan");

  if (data.waliKelasId) {
    const wali = await prisma.user.findUnique({
      where: { id: data.waliKelasId },
    });
    if (!wali || wali.role !== "GURU") err("Wali kelas harus berrole guru");
  }

  const bentrok = await prisma.kelas.findFirst({
    where: { name: data.name, NOT: { id: data.kelasId } },
  });
  if (bentrok) err("Nama kelas sudah digunakan kelas lain");

  await prisma.kelas.update({
    where: { id: data.kelasId },
    data: {
      name: data.name,
      tingkat: data.tingkat,
      jurusan: data.jurusan ?? null,
      tahunAjaran: data.tahunAjaran,
      waliKelasId: data.waliKelasId ?? null,
    },
  });

  revalidatePath(TARGET);
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/mapel");
  revalidatePath("/dashboard/kurikulum/kelas");
  ok("Data kelas diperbarui", `&kelas=${data.kelasId}`);
}

/* ------------------------------------------------------------------ */
/*  Anggota siswa (batch)                                              */
/* ------------------------------------------------------------------ */

export async function setAnggotaKelas(formData: FormData) {
  await requireRole("ADMIN");

  const kelasId = str(formData, "kelasId");
  const siswaIds = Array.from(new Set(list(formData, "siswaIds")));
  if (!kelasId) err("Kelas tidak valid");

  const kelas = await prisma.kelas.findUnique({ where: { id: kelasId } });
  if (!kelas) err("Kelas tidak ditemukan");

  if (siswaIds.length > 0) {
    const siswa = await prisma.user.findMany({
      where: { id: { in: siswaIds } },
    });
    if (siswa.length !== siswaIds.length) err("Ada siswa yang tidak ditemukan");
    const bukanSiswa = siswa.filter((s) => s.role !== "SISWA");
    if (bukanSiswa.length > 0) {
      err(`User ${bukanSiswa[0]?.name} bukan siswa`);
    }

    // Satu siswa hanya boleh ada di satu kelas per tahun ajaran yang sama.
    const konflik = await prisma.kelasSiswa.findMany({
      where: {
        siswaId: { in: siswaIds },
        kelasId: { not: kelasId },
        kelas: { tahunAjaran: kelas.tahunAjaran },
      },
      include: { kelas: true, siswa: true },
    });
    if (konflik.length > 0) {
      const k = konflik[0]!;
      const nama = k.siswa.name;
      err(
        `${nama} sudah terdaftar di kelas ${k.kelas.name} (TA ${k.kelas.tahunAjaran})`,
      );
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.kelasSiswa.deleteMany({ where: { kelasId } });
    if (siswaIds.length > 0) {
      await tx.kelasSiswa.createMany({
        data: siswaIds.map((siswaId) => ({ kelasId, siswaId })),
      });
    }
  });

  revalidatePath(TARGET);
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/kurikulum/kelas");
  revalidatePath("/dashboard/siswa");
  ok(
    siswaIds.length > 0
      ? `${siswaIds.length} siswa disimpan di kelas ${kelas.name}`
      : `Semua siswa dikeluarkan dari kelas ${kelas.name}`,
    `&kelas=${kelasId}`,
  );
}

/* ------------------------------------------------------------------ */
/*  Guru pengampu (batch)                                              */
/* ------------------------------------------------------------------ */

export async function setGuruKelas(formData: FormData) {
  await requireRole("ADMIN");

  const kelasId = str(formData, "kelasId");
  const guruIds = Array.from(new Set(list(formData, "guruIds")));
  if (!kelasId) err("Kelas tidak valid");

  const kelas = await prisma.kelas.findUnique({ where: { id: kelasId } });
  if (!kelas) err("Kelas tidak ditemukan");

  if (guruIds.length > 0) {
    const guru = await prisma.user.findMany({
      where: { id: { in: guruIds } },
    });
    if (guru.length !== guruIds.length) err("Ada guru yang tidak ditemukan");
    const bukanGuru = guru.filter((g) => g.role !== "GURU");
    if (bukanGuru.length > 0) {
      err(`User ${bukanGuru[0]?.name} bukan guru`);
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.kelasGuru.deleteMany({ where: { kelasId } });
    if (guruIds.length > 0) {
      await tx.kelasGuru.createMany({
        data: guruIds.map((guruId) => ({ kelasId, guruId })),
      });
    }
  });

  revalidatePath(TARGET);
  revalidatePath("/dashboard/admin");
  ok(
    guruIds.length > 0
      ? `${guruIds.length} guru pengampu disimpan untuk kelas ${kelas.name}`
      : `Guru pengampu kelas ${kelas.name} dikosongkan`,
    `&kelas=${kelasId}`,
  );
}

/* ------------------------------------------------------------------ */
/*  Hapus kelas                                                        */
/* ------------------------------------------------------------------ */

export async function deleteKelas(formData: FormData) {
  await requireRole("ADMIN");
  const id = str(formData, "id");
  if (!id) redirect(TARGET);

  const kelas = await prisma.kelas.findUnique({ where: { id } });
  if (!kelas) redirect(TARGET);

  // Menjaga agar tidak sengaja menghapus kelas yang sudah berisi data akademik.
  const [tugas, jadwal, mapel] = await Promise.all([
    prisma.tugas.count({ where: { kelasId: id } }),
    prisma.jadwal.count({ where: { kelasId: id } }),
    prisma.mapel.count({ where: { kelasId: id } }),
  ]);
  if (tugas + jadwal + mapel > 0) {
    err(
      `Kelas ${kelas.name} sudah memiliki mapel/jadwal/tugas. Hapus datanya lebih dulu sebelum menghapus kelas.`,
    );
  }

  await prisma.kelas
    .delete({ where: { id } })
    .catch(() => err("Gagal menghapus kelas"));

  revalidatePath(TARGET);
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/kurikulum/kelas");
  ok(`Kelas ${kelas.name} dihapus`);
}
