import "server-only";
import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { compare, hashSync } from "bcryptjs";
import { prisma } from "@/lib/db";

const cookieName = "margin_admin";
const passwordHash = process.env.ADMIN_PASSWORD
  ? hashSync(process.env.ADMIN_PASSWORD, 12)
  : null;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32)
    throw new Error("SESSION_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(value);
}

export async function verifyCredentials(email: string, password: string) {
  if (!passwordHash || !process.env.ADMIN_EMAIL) return false;
  const matches = await compare(password, passwordHash);
  return (
    matches &&
    email.trim().toLowerCase() === process.env.ADMIN_EMAIL.trim().toLowerCase()
  );
}

export async function createSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  (await cookies()).delete(cookieName);
}

export async function isAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  try {
    const result = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return result.payload.role === "admin";
  } catch {
    return false;
  }
}

export async function requestIp() {
  const h = await headers();
  return (
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

export async function checkRateLimit(
  key: string,
  max: number,
  windowMs: number,
) {
  const now = new Date();
  const existing = await prisma.rateLimit.findUnique({ where: { key } });
  if (!existing || existing.resetAt <= now) {
    await prisma.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, resetAt: new Date(now.getTime() + windowMs) },
      update: { count: 1, resetAt: new Date(now.getTime() + windowMs) },
    });
    return true;
  }
  if (existing.count >= max) return false;
  await prisma.rateLimit.update({
    where: { key },
    data: { count: { increment: 1 } },
  });
  return true;
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}
