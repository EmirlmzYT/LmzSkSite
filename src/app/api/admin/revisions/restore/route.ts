import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { SCHEDULE_CONTENT_TYPES } from "@/lib/constants";
import { restoreContentRevision } from "@/lib/content-workflow";

const restoreSchema = z.object({
  contentType: z.enum(SCHEDULE_CONTENT_TYPES),
  contentId: z.string().min(1),
  revisionId: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error || !auth.user) return auth.error;

  const parsed = restoreSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Revizyon geri alma verisi geçersiz." },
      { status: 400 },
    );
  }

  await restoreContentRevision({
    contentType: parsed.data.contentType,
    contentId: parsed.data.contentId,
    revisionId: parsed.data.revisionId,
    createdById: auth.user.id,
  });

  return NextResponse.json({ ok: true });
}
