import { randomBytes } from "node:crypto";

import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";

import type { UserRole } from "@/lib/constants";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "lmzsk_session";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export function getSessionExpiryDate() {
  return new Date(Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = getSessionExpiryDate();

  await prisma.session.create({
    data: {
      token,
      userId,
      expiresAt,
    },
  });

  return { token, expiresAt };
}

export async function deleteSession(token: string) {
  if (!token) return;

  await prisma.session.deleteMany({
    where: { token },
  });
}

export async function getAuthUserByToken(token?: string | null): Promise<AuthUser | null> {
  if (!token) return null;

  await prisma.session.deleteMany({
    where: {
      expiresAt: {
        lt: new Date(),
      },
    },
  });

  const session = await prisma.session.findUnique({
    where: { token },
    include: {
      user: true,
    },
  });

  if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role as UserRole,
  };
}

export async function getAuthUserFromRequest(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value ?? null;
  return getAuthUserByToken(token);
}

export function hasRole(user: AuthUser, role: UserRole) {
  if (role === "ADMIN") {
    return user.role === "ADMIN" || user.role === "KULUP_YONETICISI";
  }

  return user.role === "KULUP_YONETICISI";
}
