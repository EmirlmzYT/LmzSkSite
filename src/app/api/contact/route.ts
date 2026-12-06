import { NextResponse } from "next/server";
import { z } from "zod";

import { sendContactNotification } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const CONTACT_MAX_REQUESTS = 5;
const CONTACT_WINDOW_MS = 10 * 60 * 1000;

const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  subject: z.string().optional().nullable(),
  message: z.string().min(5),
  website: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  const rate = checkRateLimit(
    `contact:${getClientIp(request)}`,
    CONTACT_MAX_REQUESTS,
    CONTACT_WINDOW_MS,
  );
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: `Çok sık mesaj gönderildi. Lütfen ${rate.retryAfterSeconds} saniye sonra tekrar deneyin.`,
      },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const parsed = contactSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Form verisi geçersiz." }, { status: 400 });
  }

  const { website, ...payload } = parsed.data;

  // Honeypot field filled by bots: silently accept without persisting.
  if (website && website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const saved = await prisma.contactMessage.create({
    data: {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      subject: payload.subject,
      message: payload.message,
    },
  });

  await sendContactNotification(payload);

  return NextResponse.json({ ok: true, id: saved.id });
}
