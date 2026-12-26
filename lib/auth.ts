import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "AUTHOR" | "REVIEWER" | "EDITOR" | "ADMIN" | "SUPER_ADMIN";
};

const COOKIE_NAME = "kavora_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function secret() {
  return process.env.AUTH_SESSION_SECRET ?? (
    process.env.NODE_ENV === "development"
      ? "kavora-development-session-secret"
      : ""
  );
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createSessionToken(userId: string, role: SessionUser["role"], passwordHash: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const credentialFingerprint = sign(passwordHash);
  const payload = Buffer.from(JSON.stringify({ userId, role, expiresAt, credentialFingerprint })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export async function getSession(): Promise<SessionUser | null> {
  if (!secret()) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const separator = token.lastIndexOf(".");
  if (separator < 1) return null;
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  let data: {
    userId: string;
    role: SessionUser["role"];
    expiresAt: number;
    credentialFingerprint: string;
  };

  try {
    const expected = sign(payload);
    const expectedBuffer = Buffer.from(expected);
    const signatureBuffer = Buffer.from(signature);
    if (
      expectedBuffer.length !== signatureBuffer.length ||
      !timingSafeEqual(expectedBuffer, signatureBuffer)
    ) return null;
    data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      typeof data.userId !== "string" ||
      typeof data.role !== "string" ||
      typeof data.expiresAt !== "number" ||
      typeof data.credentialFingerprint !== "string"
    ) return null;
  } catch {
    return null;
  }

  await io();
  if (!data.expiresAt || data.expiresAt <= Math.floor(Date.now() / 1000)) return null;

  const user = await db.user.findUnique({
    where: { id: data.userId },
    select: { id: true, name: true, email: true, role: true, passwordHash: true },
  });
  if (!user?.passwordHash || user.role !== data.role) return null;
  const currentFingerprint = Buffer.from(sign(user.passwordHash));
  const sessionFingerprint = Buffer.from(data.credentialFingerprint);
  if (
    currentFingerprint.length !== sessionFingerprint.length ||
    !timingSafeEqual(currentFingerprint, sessionFingerprint)
  ) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as SessionUser["role"],
  };
}

export async function setSession(userId: string, role: SessionUser["role"], passwordHash: string) {
  if (!secret()) throw new Error("AUTH_SESSION_SECRET is not configured.");
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, createSessionToken(userId, role, passwordHash), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_SECONDS,
    path: "/",
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}
