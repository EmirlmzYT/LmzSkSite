import { env } from "@/lib/env";
import { normalizePhone } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

type SendResult = {
  ok: boolean;
  externalId?: string;
  errorMessage?: string;
};

async function logNotification(input: {
  channel: "SMS" | "WHATSAPP";
  provider: string;
  recipient: string;
  template: string;
  payloadJson?: string;
  result: SendResult;
}) {
  await prisma.notificationLog.create({
    data: {
      channel: input.channel,
      provider: input.provider,
      recipient: input.recipient,
      template: input.template,
      payloadJson: input.payloadJson ?? null,
      status: input.result.ok ? "SENT" : "FAILED",
      externalId: input.result.externalId ?? null,
      errorMessage: input.result.errorMessage ?? null,
      sentAt: input.result.ok ? new Date() : null,
      retryCount: input.result.ok ? 0 : 1,
      nextRetryAt: input.result.ok ? null : new Date(Date.now() + 15 * 60 * 1000),
    },
  });
}

async function sendViaNetgsm(phone: string, message: string): Promise<SendResult> {
  if (!env.NETGSM_USER || !env.NETGSM_PASS || !env.NETGSM_HEADER) {
    return { ok: false, errorMessage: "NETGSM yapılandırması eksik." };
  }

  try {
    const params = new URLSearchParams({
      usercode: env.NETGSM_USER,
      password: env.NETGSM_PASS,
      gsmno: phone.replace(/^\+/, ""),
      message,
      msgheader: env.NETGSM_HEADER,
      filter: "0",
      startdate: "",
      stopdate: "",
      appname: "lmzsk-v3",
    });

    const response = await fetch("https://api.netgsm.com.tr/sms/send/get/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const text = (await response.text()).trim();
    if (!response.ok || !/^\d+$/.test(text)) {
      return { ok: false, errorMessage: `NETGSM yanıtı: ${text || response.status}` };
    }

    return { ok: true, externalId: text };
  } catch (error) {
    return { ok: false, errorMessage: error instanceof Error ? error.message : "SMS hatası" };
  }
}

async function sendViaMetaWhatsapp(phone: string, message: string): Promise<SendResult> {
  if (!env.META_WHATSAPP_TOKEN || !env.META_WHATSAPP_PHONE_NUMBER_ID) {
    return { ok: false, errorMessage: "Meta WhatsApp yapılandırması eksik." };
  }

  try {
    const endpoint = `https://graph.facebook.com/v23.0/${env.META_WHATSAPP_PHONE_NUMBER_ID}/messages`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.META_WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: phone.replace(/^\+/, ""),
        type: "text",
        text: {
          body: message,
        },
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    };
    if (!response.ok) {
      return { ok: false, errorMessage: payload.error?.message ?? "WhatsApp gönderimi başarısız." };
    }

    return { ok: true, externalId: payload.messages?.[0]?.id };
  } catch (error) {
    return {
      ok: false,
      errorMessage: error instanceof Error ? error.message : "WhatsApp hatası",
    };
  }
}

export async function sendSmsNotification(params: {
  phone: string;
  template: string;
  message: string;
  payload?: unknown;
}) {
  const normalizedPhone = normalizePhone(params.phone);
  const result = await sendViaNetgsm(normalizedPhone, params.message);

  await logNotification({
    channel: "SMS",
    provider: "NETGSM",
    recipient: normalizedPhone,
    template: params.template,
    payloadJson: params.payload ? JSON.stringify(params.payload) : undefined,
    result,
  });

  return result;
}

export async function sendWhatsappNotification(params: {
  phone: string;
  template: string;
  message: string;
  payload?: unknown;
}) {
  const normalizedPhone = normalizePhone(params.phone);
  const result = await sendViaMetaWhatsapp(normalizedPhone, params.message);

  await logNotification({
    channel: "WHATSAPP",
    provider: "META",
    recipient: normalizedPhone,
    template: params.template,
    payloadJson: params.payload ? JSON.stringify(params.payload) : undefined,
    result,
  });

  return result;
}
