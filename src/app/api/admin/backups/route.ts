import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { requireApiUser } from "@/lib/api-utils";
import { listBackupSnapshots } from "@/lib/backups";

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const snapshots = await listBackupSnapshots();
  return NextResponse.json({ ok: true, data: snapshots });
}

