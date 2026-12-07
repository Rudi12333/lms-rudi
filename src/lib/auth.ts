import "server-only";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { getSession, type SessionPayload } from "./session";
import { isRole, ROLE_HOME, type Role } from "./constants";

/** Ambil sesi aktif dan pastikan user masih ada serta aktif di database. */
export async function getActiveSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, role: true, name: true, email: true, isActive: true },
    });
    if (!user || !user.isActive || !isRole(user.role)) return null;
    return {
      userId: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    };
  } catch {
    return null;
  }
}

/** Wajib login. Melempar redirect ke /login bila belum login. */
export async function requireSession(): Promise<SessionPayload> {
  const session = await getActiveSession();
  if (!session) redirect("/login");
  return session;
}

/** Wajib login DAN role harus salah satu dari `roles`. */
export async function requireRole(...roles: Role[]): Promise<SessionPayload> {
  const session = await requireSession();
  if (!roles.includes(session.role)) {
    redirect(ROLE_HOME[session.role]);
  }
  return session;
}
