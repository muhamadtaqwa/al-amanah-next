import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "al-amanah-next-super-secret-jwt-key-2026"
);

const ONLINE_TTL_MS = 5 * 60 * 1000;
const globalForOnline = globalThis as unknown as {
  onlineUsers?: Map<number, number>;
};
const onlineUsers = globalForOnline.onlineUsers ?? new Map<number, number>();
if (!globalForOnline.onlineUsers) globalForOnline.onlineUsers = onlineUsers;

export function markUserOnline(userId: number) {
  const now = Date.now();
  onlineUsers.set(userId, now);
  for (const [id, lastSeen] of onlineUsers.entries()) {
    if (now - lastSeen > ONLINE_TTL_MS) onlineUsers.delete(id);
  }
}

export function getOnlineUserCount(): number {
  const now = Date.now();
  for (const [id, lastSeen] of onlineUsers.entries()) {
    if (now - lastSeen > ONLINE_TTL_MS) onlineUsers.delete(id);
  }
  return onlineUsers.size;
}

export const SESSION_COOKIE = "al_amanah_session";

export interface SessionPayload {
  userId: number;
  username: string;
  role: "admin" | "ustadz" | "santri";
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return {
      userId: Number(payload.userId),
      username: String(payload.username),
      role: payload.role as SessionPayload["role"],
    };
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await verifySession(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      username: true,
      role: true,
      santri: {
        select: {
          id: true,
          nis: true,
          namaLengkap: true,
          jenisKelamin: true,
          poinKedisiplinan: true,
        },
      },
      ustadz: {
        select: {
          id: true,
          niu: true,
          namaLengkap: true,
        },
      },
    },
  });

  if (user) markUserOnline(user.id);
  return user;
}
