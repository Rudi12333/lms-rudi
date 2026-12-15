import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

const prisma = new PrismaClient();

const adminSchema = z.object({
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  name: z.string().trim().min(1),
  nomorInduk: z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9.-]{3,19}$/),
  jenisKelamin: z.enum(["L", "P"]),
  password: z.string().min(12),
});

async function main() {
  const parsed = adminSchema.safeParse({
    email: process.env.ADMIN_EMAIL,
    name: process.env.ADMIN_NAME,
    nomorInduk: process.env.ADMIN_NOMOR_INDUK,
    jenisKelamin: process.env.ADMIN_JENIS_KELAMIN,
    password: process.env.ADMIN_PASSWORD,
  });

  if (!parsed.success) {
    throw new Error(
      "Set ADMIN_EMAIL, ADMIN_NAME, ADMIN_NOMOR_INDUK (NIP unik), ADMIN_JENIS_KELAMIN (L/P), and an ADMIN_PASSWORD of at least 12 characters.",
    );
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email: parsed.data.email }, { nomorInduk: parsed.data.nomorInduk }],
    },
    select: { id: true },
  });

  if (existing) {
    throw new Error(
      `An account already exists for ${parsed.data.email} or NIP ${parsed.data.nomorInduk}.`,
    );
  }

  await prisma.user.create({
    data: {
      email: parsed.data.email,
      name: parsed.data.name,
      nomorInduk: parsed.data.nomorInduk,
      jenisKelamin: parsed.data.jenisKelamin,
      password: await bcrypt.hash(parsed.data.password, 12),
      role: "ADMIN",
    },
  });

  console.log(`Created admin account for ${parsed.data.email}.`);
}

main()
  .catch((error) => {
    console.error("Admin account creation failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
