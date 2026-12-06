import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const subscribeSchema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  const rate = checkRateLimit(`newsletter:${getClientIp(request)}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, message: "Çok sık istek gönderildi. Lütfen daha sonra tekrar deneyin." },
      { status: 429 },
    );
  }

  const parsed = subscribeSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Geçerli bir e-posta adresi girin." }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  await prisma.newsletterSubscriber.upsert({
    where: { email },
    update: { isActive: true },
    create: { email, isActive: true },
  });

  return NextResponse.json({ ok: true, message: "Bülten aboneliğiniz tamamlandı." });
}
