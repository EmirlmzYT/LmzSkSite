import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { restoreBackupSnapshot } from "@/lib/backups";
import { prisma } from "@/lib/prisma";

const restoreSchema = z.object({
  snapshotId: z.string().min(1),
  confirmation: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request, "KULUP_YONETICISI");
  if (auth.error || !auth.user) return auth.error;

  const parsed = restoreSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Restore verisi geçersiz." }, { status: 400 });
  }

  if (parsed.data.confirmation.trim() !== "RESTORE") {
    return NextResponse.json(
      { ok: false, message: "Onay metni RESTORE olmali." },
      { status: 400 },
    );
  }

  await prisma.$disconnect();
  const result = await restoreBackupSnapshot(parsed.data.snapshotId);

  console.info(
    `[backup-restore] by=${auth.user.email} snapshot=${parsed.data.snapshotId} at=${result.restoredAt}`,
  );

  return NextResponse.json({ ok: true, data: result });
}
