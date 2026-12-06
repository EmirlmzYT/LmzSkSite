import { NextResponse } from "next/server";
import { z } from "zod";

import { createSession, SESSION_COOKIE_NAME, verifyPassword } from "@/lib/auth";
import { ensureBootstrapData } from "@/lib/bootstrap";
import { prisma } from "@/lib/prisma";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  await ensureBootstrapData();

  const parsed = loginSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Geçersiz giriş verisi." }, { status: 400 });
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.isActive) {
    return NextResponse.json({ ok: false, message: "Kullanıcı bulunamadı." }, { status: 401 });
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);
  if (!passwordValid) {
    return NextResponse.json({ ok: false, message: "Şifre yanlis." }, { status: 401 });
  }

  const session = await createSession(user.id);
  const response = NextResponse.json({ ok: true });

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: session.token,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    expires: session.expiresAt,
  });

  return response;
}
