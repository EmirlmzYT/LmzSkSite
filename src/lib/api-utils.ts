import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getAuthUserFromRequest, hasRole } from "@/lib/auth";
import type { UserRole } from "@/lib/constants";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function requireApiUser(
  request: NextRequest,
  role: UserRole = "ADMIN",
) {
  const user = await getAuthUserFromRequest(request);
  if (!user) {
    return { error: jsonError("Oturum bulunamadı.", 401) as NextResponse, user: null };
  }

  if (!hasRole(user, role)) {
    return { error: jsonError("Bu islem için yetkiniz yok.", 403) as NextResponse, user: null };
  }

  return { error: null, user };
}
