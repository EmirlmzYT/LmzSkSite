import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAnalyticsSummary } from "@/lib/analytics";
import { requireApiUser } from "@/lib/api-utils";

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const summary = await getAnalyticsSummary();
  return NextResponse.json({ ok: true, data: summary });
}
