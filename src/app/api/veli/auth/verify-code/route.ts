import { NextResponse } from "next/server";
import { z } from "zod";

import {
  PARENT_SESSION_COOKIE_NAME,
  createParentSession,
  verifyLoginOtp,
} from "@/lib/parent-auth";

const schema = z.object({
  phone: z.string().min(10),
  code: z.string().min(4).max(8),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Doğrulama verisi geçersiz." }, { status: 400 });
  }

  const verified = await verifyLoginOtp(parsed.data.phone, parsed.data.code);
  if (!verified.ok) {
    return NextResponse.json({ ok: false, message: verified.message }, { status: 400 });
  }

  const session = await createParentSession(verified.parent.id);
  const response = NextResponse.json({
    ok: true,
    parent: {
      id: verified.parent.id,
      fullName: verified.parent.fullName,
      phone: verified.parent.phone,
      email: verified.parent.email,
    },
  });

  response.cookies.set(PARENT_SESSION_COOKIE_NAME, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: session.expiresAt,
  });

  return response;
}
