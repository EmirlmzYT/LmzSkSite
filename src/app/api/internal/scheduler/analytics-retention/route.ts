import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { runAnalyticsRetention } from "@/lib/analytics";
import { hasValidInternalToken } from "@/lib/internal-token";

export async function POST(request: NextRequest) {
  if (!hasValidInternalToken(request)) {
    return NextResponse.json({ ok: false, message: "Yetkisiz istek." }, { status: 401 });
  }

  const result = await runAnalyticsRetention();
  return NextResponse.json({ ok: true, data: result });
}
