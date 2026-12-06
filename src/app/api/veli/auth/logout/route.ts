import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  PARENT_SESSION_COOKIE_NAME,
  deleteParentSession,
} from "@/lib/parent-auth";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(PARENT_SESSION_COOKIE_NAME)?.value ?? null;
  await deleteParentSession(token);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(PARENT_SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: new Date(0),
  });

  return response;
}
