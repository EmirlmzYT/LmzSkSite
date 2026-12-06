import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { normalizePhone } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

const promoteSchema = z.object({
  id: z.string(),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const parsed = promoteSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Geçersiz terfi isteği." }, { status: 400 });
  }

  const trial = await prisma.trialApplication.findUnique({
    where: { id: parsed.data.id },
  });

  if (!trial) {
    return NextResponse.json({ ok: false, message: "Ön kayıt bulunamadı." }, { status: 404 });
  }

  if (trial.athleteId) {
    return NextResponse.json({ ok: false, message: "Bu kayıt zaten öğrenciye dönüştürülmüş." }, { status: 400 });
  }

  const normalizedPhone = normalizePhone(trial.phone);

  const result = await prisma.$transaction(async (tx) => {
    const parent = await tx.parent.upsert({
      where: { phone: normalizedPhone },
      update: {
        fullName: trial.guardianName,
        email: trial.email,
      },
      create: {
        fullName: trial.guardianName,
        phone: normalizedPhone,
        email: trial.email,
      },
    });

    const athlete = await tx.athlete.create({
      data: {
        fullName: trial.fullName,
        birthYear: trial.birthYear,
        parentId: parent.id,
        branchId: trial.branchId,
      },
    });

    if (trial.status === "WAITLIST" && trial.branchId && trial.queuePosition != null) {
      await tx.trialApplication.updateMany({
        where: {
          branchId: trial.branchId,
          status: "WAITLIST",
          queuePosition: { gt: trial.queuePosition },
        },
        data: {
          queuePosition: { decrement: 1 },
        },
      });
    }

    const updatedTrial = await tx.trialApplication.update({
      where: { id: trial.id },
      data: {
        parentId: parent.id,
        athleteId: athlete.id,
        promotedAt: new Date(),
        status: "CONTACTED",
        queuePosition: null,
      },
    });

    const period = new Intl.DateTimeFormat("tr-TR", {
      month: "long",
      year: "numeric",
      timeZone: "Europe/Istanbul",
    }).format(new Date());

    await tx.duesRecord.create({
      data: {
        athleteId: athlete.id,
        periodLabel: period,
        amountCents: 0,
        status: "PENDING",
        note: "Manuel aidat kaydı",
        updatedById: auth.user?.id ?? null,
      },
    });

    return { parent, athlete, trial: updatedTrial };
  });

  return NextResponse.json({ ok: true, data: result });
}
