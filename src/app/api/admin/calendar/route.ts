import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { requireApiUser } from "@/lib/api-utils";
import { listScheduledItems } from "@/lib/publish-scheduler";

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const items = await listScheduledItems();
  return NextResponse.json({ ok: true, data: items });
}

