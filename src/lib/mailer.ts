import nodemailer from "nodemailer";

import { env } from "@/lib/env";

function canSendMail() {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

function createTransporter() {
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

export async function sendContactNotification(input: {
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
}) {
  if (!canSendMail()) {
    return { sent: false, reason: "SMTP devre dışı" };
  }

  await createTransporter().sendMail({
    from: env.SMTP_FROM,
    to: env.CONTACT_TARGET_EMAIL,
    replyTo: input.email,
    subject: input.subject
      ? `Yeni İletişim Mesajı: ${input.subject}`
      : "Yeni İletişim Mesajı",
    text: [
      `Ad Soyad: ${input.name}`,
      `E-posta: ${input.email}`,
      `Telefon: ${input.phone ?? "-"}`,
      "",
      input.message,
    ].join("\n"),
  });

  return { sent: true };
}

export async function sendTrialApplicationNotification(input: {
  fullName: string;
  guardianName: string;
  birthYear: number;
  phone: string;
  email?: string | null;
  branchInterest: string;
  experienceLevel?: string | null;
  preferredDays?: string | null;
  message?: string | null;
}) {
  if (!canSendMail()) {
    return { sent: false, reason: "SMTP devre dışı" };
  }

  await createTransporter().sendMail({
    from: env.SMTP_FROM,
    to: env.CONTACT_TARGET_EMAIL,
    replyTo: input.email || undefined,
    subject: `Yeni Ön Kayıt Başvurusu: ${input.fullName}`,
    text: [
      `Başvuran: ${input.fullName}`,
      `Veli: ${input.guardianName}`,
      `Doğum Yılı: ${input.birthYear}`,
      `Telefon: ${input.phone}`,
      `E-posta: ${input.email ?? "-"}`,
      `İlgilendiği Branş: ${input.branchInterest}`,
      `Deneyim Seviyesi: ${input.experienceLevel ?? "-"}`,
      `Tercih Edilen Günler: ${input.preferredDays ?? "-"}`,
      "",
      "Mesaj:",
      input.message ?? "-",
    ].join("\n"),
  });

  return { sent: true };
}
