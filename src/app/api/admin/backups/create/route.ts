import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { requireApiUser } from "@/lib/api-utils";
import { createBackupSnapshot } from "@/lib/backups";

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const snapshot = await createBackupSnapshot();
  return NextResponse.json({ ok: true, data: snapshot });
}

