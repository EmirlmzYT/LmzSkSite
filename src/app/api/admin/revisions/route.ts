import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { SCHEDULE_CONTENT_TYPES } from "@/lib/constants";
import { listContentRevisions } from "@/lib/content-workflow";

const querySchema = z.object({
  contentType: z.enum(SCHEDULE_CONTENT_TYPES),
  contentId: z.string().min(1),
});

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const parsed = querySchema.safeParse({
    contentType: request.nextUrl.searchParams.get("contentType"),
    contentId: request.nextUrl.searchParams.get("contentId"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Revizyon sorgusu geçersiz." },
      { status: 400 },
    );
  }

  const revisions = await listContentRevisions(
    parsed.data.contentType,
    parsed.data.contentId,
  );
  return NextResponse.json({ ok: true, data: revisions });
}
