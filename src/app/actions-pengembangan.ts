"use server";

/**
 * Server actions fitur pengembangan (mengikuti ide fitur LMS contoh):
 * Materi pembelajaran, Asesmen/kuis pilihan ganda, dan operator OKUS.
 * Setiap action memeriksa autentikasi + otorisasi di server.
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import {
  ambilFileOpsional,
  BerkasTidakValid,
  hapusBerkas,
  simpanBerkas,
} from "@/lib/berkas";

function str(data: FormData, key: string) {
  const v = data.get(key);
  return typeof v === "string" ? v.trim() : "";
}

const urlSchema = z
  .string()
  .max(1000, "Tautan terlalu panjang")
  .refine((v) => {
    try {
      const u = new URL(v);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }, "Tautan harus berupa URL http:// atau https:// yang valid");

/* ------------------------------------------------------------------ */
/*  MATERI                                                             */
/* ------------------------------------------------------------------ */

const materiSchema = z.object({
  judul: z.string().min(3, "Judul materi minimal 3 karakter").max(200),
  deskripsi: z.string().max(2000, "Deskripsi maksimal 2000 karakter").optional(),
  tipe: z.enum(["TEKS", "VIDEO", "DOKUMEN", "LINK"], {
    message: "Tipe materi tidak valid",
  }),
  tautan: urlSchema.optional(),
  mapelId: z.string().min(1, "Mata pelajaran wajib dipilih"),
});

export async function createMateri(formData: FormData) {
  const session = await requireRole("GURU", "ADMIN");
  const target = "/dashboard/guru/materi";
  const parsed = materiSchema.safeParse({
    judul: str(formData, "judul"),
    deskripsi: str(formData, "deskripsi") || undefined,
    tipe: str(formData, "tipe") || "TEKS",
    tautan: str(formData, "tautan") || undefined,
    mapelId: str(formData, "mapelId"),
  });
  if (!parsed.success) {
    redirect(
      `${target}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Data tidak valid")}`,
    );
  }
  const data = parsed.data;
  const file = ambilFileOpsional(formData);
  if (data.tipe !== "TEKS" && !data.tautan && !file) {
    redirect(
      `${target}?error=${encodeURIComponent("Materi video/dokumen/link wajib menyertakan tautan atau unggahan berkas")}`,
    );
  }
  const mapel = await prisma.mapel.findUnique({ where: { id: data.mapelId } });
  if (!mapel) redirect(`${target}?error=Mata+pelajaran+tidak+ditemukan`);
  if (session.role === "GURU" && mapel.guruId !== session.userId) {
    redirect(`${target}?error=Anda+bukan+pengampu+mata+pelajaran+ini`);
  }

  // Berkas diunggah -> materi dianggap DOKUMEN dan tautan tidak wajib.
  let berkasId: string | null = null;
  if (file) {
    try {
      berkasId = (await simpanBerkas(file, session.userId)).id;
    } catch (e) {
      if (e instanceof BerkasTidakValid) {
        redirect(`${target}?error=${encodeURIComponent(e.message)}`);
      }
      throw e;
    }
  }

  try {
    await prisma.materi.create({
      data: {
        judul: data.judul,
        deskripsi: data.deskripsi ?? "",
        tipe: berkasId ? "DOKUMEN" : data.tipe,
        tautan: data.tautan ?? null,
        berkasId,
        mapelId: data.mapelId,
        kelasId: mapel.kelasId,
        guruId: mapel.guruId ?? session.userId,
      },
    });
  } catch (e) {
    // Jangan tinggalkan berkas yatim bila materi gagal disimpan.
    await hapusBerkas(berkasId).catch(() => undefined);
    throw e;
  }
  revalidatePath(target);
  revalidatePath("/dashboard/siswa/materi");
  redirect(`${target}?sukses=Materi+diterbitkan`);
}

export async function deleteMateri(formData: FormData) {
  const session = await requireRole("GURU", "ADMIN");
  const target = "/dashboard/guru/materi";
  const id = str(formData, "id");
  if (!id) redirect(target);
  const materi = await prisma.materi.findUnique({ where: { id } });
  if (!materi) redirect(`${target}?error=Materi+tidak+ditemukan`);
  if (session.role === "GURU" && materi.guruId !== session.userId) {
    redirect(`${target}?error=Anda+tidak+boleh+menghapus+materi+ini`);
  }
  await prisma.materi.delete({ where: { id } });
  await hapusBerkas(materi.berkasId);
  revalidatePath(target);
  revalidatePath("/dashboard/siswa/materi");
  redirect(`${target}?sukses=Materi+dihapus`);
}

/* ------------------------------------------------------------------ */
/*  ASESMEN / KUIS                                                     */
/* ------------------------------------------------------------------ */

const asesmenSchema = z.object({
  judul: z.string().min(3, "Judul asesmen minimal 3 karakter").max(200),
  deskripsi: z.string().max(1000).optional(),
  mapelId: z.string().min(1, "Mata pelajaran wajib dipilih"),
  deadline: z.string().optional(),
});

export async function createAsesmen(formData: FormData) {
  const session = await requireRole("GURU", "ADMIN");
  const target = "/dashboard/guru/asesmen";
  const parsed = asesmenSchema.safeParse({
    judul: str(formData, "judul"),
    deskripsi: str(formData, "deskripsi") || undefined,
    mapelId: str(formData, "mapelId"),
    deadline: str(formData, "deadline") || undefined,
  });
  if (!parsed.success) {
    redirect(
      `${target}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Data tidak valid")}`,
    );
  }
  const data = parsed.data;
  const deadline = data.deadline ? new Date(data.deadline) : null;
  if (deadline && Number.isNaN(deadline.getTime())) {
    redirect(`${target}?error=Format+deadline+tidak+valid`);
  }
  const mapel = await prisma.mapel.findUnique({ where: { id: data.mapelId } });
  if (!mapel) redirect(`${target}?error=Mata+pelajaran+tidak+ditemukan`);
  if (session.role === "GURU" && mapel.guruId !== session.userId) {
    redirect(`${target}?error=Anda+bukan+pengampu+mata+pelajaran+ini`);
  }

  const asesmen = await prisma.asesmen.create({
    data: {
      judul: data.judul,
      deskripsi: data.deskripsi ?? "",
      status: "DRAFT",
      deadline,
      mapelId: data.mapelId,
      kelasId: mapel.kelasId,
      guruId: mapel.guruId ?? session.userId,
    },
  });
  revalidatePath(target);
  redirect(`${target}/${asesmen.id}?sukses=Asesmen+dibuat%2C+tambahkan+soalnya`);
}

async function asesmenMilikGuru(id: string, userId: string, role: string) {
  const asesmen = await prisma.asesmen.findUnique({ where: { id } });
  if (!asesmen) return null;
  if (role === "GURU" && asesmen.guruId !== userId) return null;
  return asesmen;
}

const soalSchema = z.object({
  pertanyaan: z.string().min(3, "Pertanyaan minimal 3 karakter").max(1000),
  opsiA: z.string().min(1, "Opsi A wajib diisi").max(500),
  opsiB: z.string().min(1, "Opsi B wajib diisi").max(500),
  opsiC: z.string().min(1, "Opsi C wajib diisi").max(500),
  opsiD: z.string().min(1, "Opsi D wajib diisi").max(500),
  kunci: z.enum(["A", "B", "C", "D"], { message: "Kunci jawaban tidak valid" }),
});

export async function addSoal(formData: FormData) {
  const session = await requireRole("GURU", "ADMIN");
  const asesmenId = str(formData, "asesmenId");
  const target = `/dashboard/guru/asesmen/${asesmenId}`;
  const asesmen = await asesmenMilikGuru(asesmenId, session.userId, session.role);
  if (!asesmen) redirect("/dashboard/guru/asesmen?error=Asesmen+tidak+ditemukan");

  const parsed = soalSchema.safeParse({
    pertanyaan: str(formData, "pertanyaan"),
    opsiA: str(formData, "opsiA"),
    opsiB: str(formData, "opsiB"),
    opsiC: str(formData, "opsiC"),
    opsiD: str(formData, "opsiD"),
    kunci: str(formData, "kunci"),
  });
  if (!parsed.success) {
    redirect(
      `${target}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Data tidak valid")}`,
    );
  }
  const jumlah = await prisma.soalAsesmen.count({ where: { asesmenId } });
  await prisma.soalAsesmen.create({
    data: { asesmenId, ...parsed.data, urutan: jumlah + 1 },
  });
  revalidatePath(target);
  redirect(`${target}?sukses=Soal+ditambahkan`);
}

export async function deleteSoal(formData: FormData) {
  const session = await requireRole("GURU", "ADMIN");
  const id = str(formData, "id");
  const soal = await prisma.soalAsesmen.findUnique({ where: { id } });
  if (!soal) redirect("/dashboard/guru/asesmen");
  const target = `/dashboard/guru/asesmen/${soal.asesmenId}`;
  const asesmen = await asesmenMilikGuru(soal.asesmenId, session.userId, session.role);
  if (!asesmen) redirect("/dashboard/guru/asesmen?error=Anda+tidak+boleh+mengubah+asesmen+ini");
  await prisma.soalAsesmen.delete({ where: { id } });
  revalidatePath(target);
  redirect(`${target}?sukses=Soal+dihapus`);
}

export async function toggleAsesmenStatus(formData: FormData) {
  const session = await requireRole("GURU", "ADMIN");
  const id = str(formData, "id");
  const target = `/dashboard/guru/asesmen/${id}`;
  const asesmen = await asesmenMilikGuru(id, session.userId, session.role);
  if (!asesmen) redirect("/dashboard/guru/asesmen?error=Asesmen+tidak+ditemukan");

  const statusBaru = asesmen.status === "TERBIT" ? "DRAFT" : "TERBIT";
  if (statusBaru === "TERBIT") {
    const jumlahSoal = await prisma.soalAsesmen.count({ where: { asesmenId: id } });
    if (jumlahSoal === 0) {
      redirect(`${target}?error=Tambahkan+minimal+1+soal+sebelum+menerbitkan`);
    }
  }
  await prisma.asesmen.update({ where: { id }, data: { status: statusBaru } });
  revalidatePath(target);
  revalidatePath("/dashboard/guru/asesmen");
  revalidatePath("/dashboard/siswa/asesmen");
  redirect(
    `${target}?sukses=${encodeURIComponent(statusBaru === "TERBIT" ? "Asesmen diterbitkan untuk siswa" : "Asesmen dikembalikan ke draft")}`,
  );
}

export async function deleteAsesmen(formData: FormData) {
  const session = await requireRole("GURU", "ADMIN");
  const id = str(formData, "id");
  const asesmen = await asesmenMilikGuru(id, session.userId, session.role);
  if (!asesmen) redirect("/dashboard/guru/asesmen?error=Asesmen+tidak+ditemukan");
  await prisma.jawabanAsesmen.deleteMany({ where: { asesmenId: id } });
  await prisma.soalAsesmen.deleteMany({ where: { asesmenId: id } });
  await prisma.asesmen.delete({ where: { id } });
  revalidatePath("/dashboard/guru/asesmen");
  revalidatePath("/dashboard/siswa/asesmen");
  redirect("/dashboard/guru/asesmen?sukses=Asesmen+dihapus");
}

export async function submitAsesmen(formData: FormData) {
  const session = await requireRole("SISWA");
  const asesmenId = str(formData, "asesmenId");
  const target = "/dashboard/siswa/asesmen";

  const asesmen = await prisma.asesmen.findUnique({
    where: { id: asesmenId },
    include: { soal: { orderBy: { urutan: "asc" } } },
  });
  if (!asesmen || asesmen.status !== "TERBIT") {
    redirect(`${target}?error=Asesmen+tidak+tersedia`);
  }
  if (asesmen.deadline && asesmen.deadline < new Date()) {
    redirect(`${target}?error=Deadline+asesmen+sudah+lewat`);
  }
  const anggota = await prisma.kelasSiswa.findUnique({
    where: { kelasId_siswaId: { kelasId: asesmen.kelasId, siswaId: session.userId } },
  });
  if (!anggota) redirect(`${target}?error=Anda+bukan+anggota+kelas+ini`);

  const sudah = await prisma.jawabanAsesmen.findUnique({
    where: { asesmenId_siswaId: { asesmenId, siswaId: session.userId } },
  });
  if (sudah) redirect(`${target}?error=Anda+sudah+mengerjakan+asesmen+ini`);

  const jawaban: Record<string, string> = {};
  let benar = 0;
  for (const soal of asesmen.soal) {
    const pilihan = str(formData, `soal_${soal.id}`).toUpperCase();
    if (["A", "B", "C", "D"].includes(pilihan)) {
      jawaban[soal.id] = pilihan;
      if (pilihan === soal.kunci) benar += 1;
    }
  }
  const totalSoal = asesmen.soal.length;
  const skor = totalSoal > 0 ? Math.round((benar / totalSoal) * 1000) / 10 : 0;

  await prisma.jawabanAsesmen.create({
    data: {
      asesmenId,
      siswaId: session.userId,
      jawaban: JSON.stringify(jawaban),
      skor,
      benar,
      totalSoal,
    },
  });
  revalidatePath(target);
  revalidatePath(`/dashboard/guru/asesmen/${asesmenId}`);
  redirect(`${target}?sukses=${encodeURIComponent(`Asesmen terkirim. Skor kamu: ${skor}`)}`);
}

/* ------------------------------------------------------------------ */
/*  OKUS (operator platform)                                           */
/* ------------------------------------------------------------------ */

async function catatLog(actor: string, aksi: string, detail: string) {
  await prisma.activityLog
    .create({ data: { actor, actorRole: "OKUS", aksi, detail } })
    .catch(() => undefined);
}

const paketSchema = z.object({
  nama: z.string().min(2, "Nama paket minimal 2 karakter").max(60),
  harga: z.number({ message: "Harga harus berupa angka" }).min(0),
  maxSekolah: z.number().int().min(1, "Maks. sekolah minimal 1"),
  maxUser: z.number().int().min(1, "Maks. user minimal 1"),
  fitur: z.string().max(500).optional(),
});

export async function createPaket(formData: FormData) {
  const session = await requireRole("OKUS");
  const target = "/dashboard/okus";
  const parsed = paketSchema.safeParse({
    nama: str(formData, "nama"),
    harga: Number(str(formData, "harga") || "0"),
    maxSekolah: Number(str(formData, "maxSekolah") || "1"),
    maxUser: Number(str(formData, "maxUser") || "100"),
    fitur: str(formData, "fitur") || undefined,
  });
  if (!parsed.success) {
    redirect(
      `${target}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Data tidak valid")}`,
    );
  }
  const existing = await prisma.paket.findUnique({ where: { nama: parsed.data.nama } });
  if (existing) redirect(`${target}?error=Nama+paket+sudah+ada`);
  await prisma.paket.create({
    data: { ...parsed.data, fitur: parsed.data.fitur ?? "" },
  });
  await catatLog(session.name, "create_paket", `Paket ${parsed.data.nama} dibuat`);
  revalidatePath(target);
  redirect(`${target}?sukses=Paket+ditambahkan`);
}

export async function togglePaket(formData: FormData) {
  const session = await requireRole("OKUS");
  const id = str(formData, "id");
  const paket = await prisma.paket.findUnique({ where: { id } });
  if (!paket) redirect("/dashboard/okus?error=Paket+tidak+ditemukan");
  await prisma.paket.update({ where: { id }, data: { isActive: !paket.isActive } });
  await catatLog(
    session.name,
    "toggle_paket",
    `Paket ${paket.nama} ${paket.isActive ? "dinonaktifkan" : "diaktifkan"}`,
  );
  revalidatePath("/dashboard/okus");
  redirect("/dashboard/okus?sukses=Status+paket+diperbarui");
}

const sekolahSchema = z.object({
  nama: z.string().min(3, "Nama sekolah minimal 3 karakter").max(120),
  npsn: z.string().max(20).optional(),
  alamat: z.string().max(300).optional(),
  email: z.string().email("Format email tidak valid").optional(),
  paketId: z.string().optional(),
});

export async function createSekolah(formData: FormData) {
  const session = await requireRole("OKUS");
  const target = "/dashboard/okus";
  const parsed = sekolahSchema.safeParse({
    nama: str(formData, "nama"),
    npsn: str(formData, "npsn") || undefined,
    alamat: str(formData, "alamat") || undefined,
    email: str(formData, "email") || undefined,
    paketId: str(formData, "paketId") || undefined,
  });
  if (!parsed.success) {
    redirect(
      `${target}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Data tidak valid")}`,
    );
  }
  const existing = await prisma.sekolah.findUnique({ where: { nama: parsed.data.nama } });
  if (existing) redirect(`${target}?error=Nama+sekolah+sudah+terdaftar`);
  await prisma.sekolah.create({
    data: {
      nama: parsed.data.nama,
      npsn: parsed.data.npsn ?? null,
      alamat: parsed.data.alamat ?? null,
      email: parsed.data.email ?? null,
      paketId: parsed.data.paketId ?? null,
    },
  });
  await catatLog(session.name, "create_sekolah", `Sekolah ${parsed.data.nama} didaftarkan`);
  revalidatePath(target);
  redirect(`${target}?sukses=Sekolah+ditambahkan`);
}

export async function toggleSekolah(formData: FormData) {
  const session = await requireRole("OKUS");
  const id = str(formData, "id");
  const sekolah = await prisma.sekolah.findUnique({ where: { id } });
  if (!sekolah) redirect("/dashboard/okus?error=Sekolah+tidak+ditemukan");
  await prisma.sekolah.update({ where: { id }, data: { isActive: !sekolah.isActive } });
  await catatLog(
    session.name,
    "toggle_sekolah",
    `Sekolah ${sekolah.nama} ${sekolah.isActive ? "dinonaktifkan" : "diaktifkan"}`,
  );
  revalidatePath("/dashboard/okus");
  redirect("/dashboard/okus?sukses=Status+sekolah+diperbarui");
}
