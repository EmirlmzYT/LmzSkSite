import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const voteSchema = z.object({
  optionId: z.string().min(1),
});

export async function POST(request: Request) {
  const rate = checkRateLimit(`poll-vote:${getClientIp(request)}`, 10, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, message: "Çok sık oy kullandınız. Lütfen daha sonra tekrar deneyin." },
      { status: 429 },
    );
  }

  const parsed = voteSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Geçersiz anket seçeneği." }, { status: 400 });
  }

  const option = await prisma.pollOption.findUnique({
    where: { id: parsed.data.optionId },
    include: { poll: true },
  });

  if (!option || !option.poll.isActive) {
    return NextResponse.json({ ok: false, message: "Anket aktif değil." }, { status: 404 });
  }

  const updated = await prisma.pollOption.update({
    where: { id: option.id },
    data: { votes: { increment: 1 } },
  });

  return NextResponse.json({ ok: true, data: updated });
}
