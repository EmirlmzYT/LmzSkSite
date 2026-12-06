import { NextResponse } from "next/server";
import { z } from "zod";

import { sendContactNotification } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";

const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  subject: z.string().optional().nullable(),
  message: z.string().min(5),
});

export async function POST(request: Request) {
  const parsed = contactSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Form verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;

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
