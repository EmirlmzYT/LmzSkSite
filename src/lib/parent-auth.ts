import { createHash, randomBytes } from "node:crypto";

import type { NextRequest } from "next/server";

import { env } from "@/lib/env";
import { normalizePhone } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

export const PARENT_SESSION_COOKIE_NAME = "lmzsk_parent_session";

function getOtpSecret() {
  return env.INTERNAL_CRON_TOKEN || "lmzsk-dev-otp-secret";
}

function hashOtp(code: string) {
  return createHash("sha256").update(`${getOtpSecret()}:${code}`).digest("hex");
}

export function generateOtpCode() {
  const number = Math.floor(100000 + Math.random() * 900000);
  return String(number);
}

export function getParentSessionExpiryDate() {
  return new Date(Date.now() + env.PARENT_SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
}

export async function createParentSession(parentId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = getParentSessionExpiryDate();
  await prisma.parentSession.create({
    data: { token, parentId, expiresAt },
  });
  return { token, expiresAt };
}

export async function deleteParentSession(token?: string | null) {
  if (!token) return;
  await prisma.parentSession.deleteMany({ where: { token } });
}

export async function getParentBySessionToken(token?: string | null) {
  if (!token) return null;

  await prisma.parentSession.deleteMany({
    where: {
      expiresAt: { lt: new Date() },
    },
  });

  const session = await prisma.parentSession.findUnique({
    where: { token },
    include: {
      parent: true,
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    return null;
  }

  return session.parent;
}

export async function getParentFromRequest(request: NextRequest) {
  const token = request.cookies.get(PARENT_SESSION_COOKIE_NAME)?.value ?? null;
  return getParentBySessionToken(token);
}

export async function createLoginOtp(phoneInput: string) {
  const phone = normalizePhone(phoneInput);
  const parent = await prisma.parent.findUnique({
    where: { phone },
  });

  if (!parent) {
    return { ok: false as const, message: "Bu telefon için kayıtlı veli bulunamadı." };
  }

  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + env.OTP_TTL_MINUTES * 60 * 1000);
  await prisma.otpCode.create({
    data: {
      parentId: parent.id,
      phone,
      codeHash: hashOtp(code),
      expiresAt,
      purpose: "LOGIN",
    },
  });

  return { ok: true as const, code, expiresAt, parent };
}

export async function verifyLoginOtp(phoneInput: string, code: string) {
  const phone = normalizePhone(phoneInput);
  const latest = await prisma.otpCode.findFirst({
    where: {
      phone,
      purpose: "LOGIN",
      usedAt: null,
    },
    orderBy: { createdAt: "desc" },
    include: { parent: true },
  });

  if (!latest) {
    return { ok: false as const, message: "Doğrulama kodu bulunamadı." };
  }

  if (latest.expiresAt <= new Date()) {
    return { ok: false as const, message: "Doğrulama kodunun süresi doldu." };
  }

  if (latest.codeHash !== hashOtp(code.trim())) {
    await prisma.otpCode.update({
      where: { id: latest.id },
      data: { attemptCount: { increment: 1 } },
    });
    return { ok: false as const, message: "Kod hatalı." };
  }

  await prisma.otpCode.update({
    where: { id: latest.id },
    data: { usedAt: new Date() },
  });

  return { ok: true as const, parent: latest.parent };
}
