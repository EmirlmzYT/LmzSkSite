import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { collectAnalyticsEvent } from "@/lib/analytics";
import { extractUtmParams } from "@/lib/utm";

const schema = z.object({
  eventType: z.string().min(2).max(80),
  path: z.string().max(300).optional().nullable(),
  referrer: z.string().max(1000).optional().nullable(),
  pageUrl: z.string().max(2000).optional().nullable(),
  anonId: z.string().max(120).optional().nullable(),
  sessionId: z.string().max(120).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Analitik verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const utm = extractUtmParams(payload.pageUrl);
  await collectAnalyticsEvent({
    eventType: payload.eventType,
    path: payload.path,
    referrer: payload.referrer,
    source: utm.source,
    medium: utm.medium,
    campaign: utm.campaign,
    term: utm.term,
    content: utm.content,
    anonId: payload.anonId,
    sessionId: payload.sessionId,
    metadataJson: payload.metadata ? JSON.stringify(payload.metadata) : null,
  });

  return NextResponse.json({ ok: true });
}
