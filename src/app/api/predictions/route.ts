import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const predictionSchema = z.object({
  eventId: z.string().min(1),
  nickname: z.string().min(2).max(40),
  email: z.string().email(),
  predictedHome: z.coerce.number().int().min(0).max(99),
  predictedAway: z.coerce.number().int().min(0).max(99),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");

  const leaderboard = await prisma.scorePrediction.findMany({
    where: eventId ? { eventId } : undefined,
    orderBy: [{ points: "desc" }, { createdAt: "asc" }],
    take: 20,
    select: {
      id: true,
      nickname: true,
      predictedHome: true,
      predictedAway: true,
      points: true,
    },
  });

  return NextResponse.json({ ok: true, data: leaderboard });
}

export async function POST(request: Request) {
  const rate = checkRateLimit(`prediction:${getClientIp(request)}`, 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, message: "Çok sık tahmin gönderildi. Lütfen biraz bekleyin." },
      { status: 429 },
    );
  }

  const parsed = predictionSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Geçersiz tahmin verisi." }, { status: 400 });
  }

  const { eventId, nickname, email, predictedHome, predictedAway } = parsed.data;
  const normalizedEmail = email.trim().toLowerCase();

  const saved = await prisma.scorePrediction.upsert({
    where: { eventId_email: { eventId, email: normalizedEmail } },
    update: { nickname: nickname.trim(), predictedHome, predictedAway },
    create: {
      eventId,
      nickname: nickname.trim(),
      email: normalizedEmail,
      predictedHome,
      predictedAway,
    },
  });

  return NextResponse.json({ ok: true, data: { id: saved.id } });
}
