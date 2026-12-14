import { prisma } from "@/lib/prisma";
import { getActiveSession } from "@/lib/auth";

/**
 * Unduhan berkas terautentikasi. Satu-satunya jalan keluar isi berkas
 * (base64 di MongoDB) ke client.
 *
 * Otorisasi:
 * - pemilik berkas;
 * - ADMIN / KEPSEK / KURIKULUM;
 * - berkas materi: siswa anggota kelas materi itu, guru pembuat materi,
 *   guru pengampu mapelnya, atau guru pengampu kelasnya;
 * - berkas pengumpulan: guru pembuat tugasnya (siswa lain tidak boleh).
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getActiveSession();
  if (!session) {
    return new Response("Anda harus masuk terlebih dahulu.", { status: 401 });
  }

  const { id } = await params;
  const berkas = await prisma.berkas.findUnique({
    where: { id },
    include: {
      materi: {
        select: {
          guruId: true,
          kelasId: true,
          mapel: { select: { guruId: true } },
        },
      },
      pengumpulan: {
        select: { siswaId: true, tugas: { select: { guruId: true } } },
      },
    },
  });
  if (!berkas) {
    return new Response("Berkas tidak ditemukan.", { status: 404 });
  }

  let boleh =
    berkas.pemilikId === session.userId ||
    session.role === "ADMIN" ||
    session.role === "KEPSEK" ||
    session.role === "KURIKULUM";

  const materi = berkas.materi[0];
  if (!boleh && materi) {
    if (session.role === "SISWA") {
      const anggota = await prisma.kelasSiswa.findUnique({
        where: {
          kelasId_siswaId: { kelasId: materi.kelasId, siswaId: session.userId },
        },
        select: { id: true },
      });
      boleh = anggota !== null;
    } else if (session.role === "GURU") {
      if (materi.guruId === session.userId || materi.mapel.guruId === session.userId) {
        boleh = true;
      } else {
        const pengampu = await prisma.kelasGuru.findUnique({
          where: {
            kelasId_guruId: { kelasId: materi.kelasId, guruId: session.userId },
          },
          select: { id: true },
        });
        boleh = pengampu !== null;
      }
    }
  }

  const pengumpulan = berkas.pengumpulan[0];
  if (!boleh && pengumpulan && session.role === "GURU") {
    boleh = pengumpulan.tugas.guruId === session.userId;
  }

  if (!boleh) {
    return new Response("Anda tidak berhak mengunduh berkas ini.", { status: 403 });
  }

  const bytes = Buffer.from(berkas.data, "base64");
  const namaAman =
    berkas.nama
      .split(/[\\/]/)
      .pop()!
        .replace(/[\u0000-\u001f\u007f"\\]/g, "")
      .trim() || "berkas";
  // Fallback ASCII untuk filename= dan nama UTF-8 penuh di filename*=
  const namaAscii = namaAman.replace(/[^\x20-\x7e]/g, "_");
  const namaUtf8 = encodeURIComponent(namaAman).replace(
    /['()*!]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );

  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": berkas.mime,
      "Content-Disposition": `attachment; filename="${namaAscii}"; filename*=UTF-8''${namaUtf8}`,
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
