import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthUserFromRequest } from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/admin-data";

export async function GET(request: NextRequest) {
  const user = await getAuthUserFromRequest(request);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Oturum yok." }, { status: 401 });
  }

  const data = await getAdminDashboardData(user);
  return NextResponse.json({ ok: true, data });
}
