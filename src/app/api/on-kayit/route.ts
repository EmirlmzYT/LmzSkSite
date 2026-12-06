import { NextResponse } from "next/server";
import { z } from "zod";

import { collectAnalyticsEvent } from "@/lib/analytics";
import {
  getNextQueuePosition,
  resolveBranchByInterest,
  shouldQueueApplication,
} from "@/lib/branch-capacity";
import { sendTrialApplicationNotification } from "@/lib/mailer";
import { normalizePhone } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

const currentYear = new Date().getFullYear();

const trialSchema = z.object({
  fullName: z.string().min(2),
  birthYear: z.coerce.number().int().min(1950).max(currentYear),
  guardianName: z.string().min(2),
  phone: z.string().min(10),
  email: z.string().email().optional().or(z.literal("")),
  branchInterest: z.string().min(2),
  experienceLevel: z.string().optional().or(z.literal("")),
  preferredDays: z.string().optional().or(z.literal("")),
  message: z.string().optional().or(z.literal("")),
});

export async function POST(request: Request) {
  const requestBody = await request.json();
  const parsed = trialSchema.safeParse(requestBody);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Ön kayıt verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const matchedBranch = await resolveBranchByInterest(payload.branchInterest);
  const capacityResult = matchedBranch ? await shouldQueueApplication(matchedBranch.id) : null;
  const queueStatus = capacityResult?.shouldQueue ? "WAITLIST" : "ACCEPTED";
  const queuePosition =
    queueStatus === "WAITLIST" && matchedBranch
      ? await getNextQueuePosition(matchedBranch.id)
      : null;

  const created = await prisma.trialApplication.create({
    data: {
      fullName: payload.fullName.trim(),
      birthYear: payload.birthYear,
      guardianName: payload.guardianName.trim(),
      phone: normalizePhone(payload.phone),
      email: payload.email?.trim() ? payload.email.trim() : null,
      branchId: matchedBranch?.id ?? null,
      branchInterest: payload.branchInterest.trim(),
      experienceLevel: payload.experienceLevel?.trim() || null,
      preferredDays: payload.preferredDays?.trim() || null,
      message: payload.message?.trim() || null,
      status: queueStatus === "WAITLIST" ? "WAITLIST" : "NEW",
      queuePosition,
    },
  });

  await sendTrialApplicationNotification({
    fullName: created.fullName,
    guardianName: created.guardianName,
    birthYear: created.birthYear,
    phone: created.phone,
    email: created.email,
    branchInterest: created.branchInterest,
    experienceLevel: created.experienceLevel,
    preferredDays: created.preferredDays,
    message: created.message,
  });

  await collectAnalyticsEvent({
    eventType: "pre_registration_submitted",
    path: "/on-kayit",
    source: typeof requestBody.utmSource === "string" ? requestBody.utmSource : null,
    medium: typeof requestBody.utmMedium === "string" ? requestBody.utmMedium : null,
    campaign: typeof requestBody.utmCampaign === "string" ? requestBody.utmCampaign : null,
    term: typeof requestBody.utmTerm === "string" ? requestBody.utmTerm : null,
    content: typeof requestBody.utmContent === "string" ? requestBody.utmContent : null,
    metadataJson: JSON.stringify({
      branchId: created.branchId,
      branchInterest: created.branchInterest,
      queueStatus,
      queuePosition,
    }),
  });

  return NextResponse.json({
    ok: true,
    id: created.id,
    queueStatus,
    queuePosition,
  });
}
