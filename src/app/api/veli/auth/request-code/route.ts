import { NextResponse } from "next/server";
import { z } from "zod";

import { createLoginOtp } from "@/lib/parent-auth";
import { maskPhone } from "@/lib/phone";
import { sendSmsNotification } from "@/lib/notifications";

const schema = z.object({
  phone: z.string().min(10),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Telefon bilgisi geçersiz." }, { status: 400 });
  }

  const otp = await createLoginOtp(parsed.data.phone);
  if (!otp.ok) {
    return NextResponse.json({ ok: false, message: otp.message }, { status: 404 });
  }

  const smsResult = await sendSmsNotification({
    phone: otp.parent.phone,
    template: "parent_login_otp",
    message: `LMZSK doğrulama kodunuz: ${otp.code}. Süre: 5 dakika.`,
    payload: { parentId: otp.parent.id },
  });

  return NextResponse.json({
    ok: true,
    smsSent: smsResult.ok,
    maskedPhone: maskPhone(otp.parent.phone),
    devCode: process.env.NODE_ENV === "production" ? undefined : otp.code,
  });
}
