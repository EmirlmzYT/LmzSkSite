import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { env } from "@/lib/env";
import { publishDueItems } from "@/lib/publish-scheduler";

function isAuthorized(request: NextRequest) {
  const token = env.INTERNAL_CRON_TOKEN?.trim();
  if (!token) return false;

  const bearer = request.headers.get("authorization");
  const headerToken =
    bearer?.startsWith("Bearer ") ? bearer.slice("Bearer ".length) : request.headers.get("x-cron-token");

  return headerToken === token;
}

export async function POST(request: NextRequest) {
  if (!env.INTERNAL_CRON_TOKEN?.trim()) {
    return NextResponse.json(
      { ok: false, message: "INTERNAL_CRON_TOKEN tanimli değil." },
      { status: 503 },
    );
  }

  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, message: "Yetkisiz istek." }, { status: 401 });
  }

  const result = await publishDueItems(new Date());
  return NextResponse.json({ ok: true, data: result });
}

