import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { getNextQueuePosition } from "@/lib/branch-capacity";
import { requireApiUser } from "@/lib/api-utils";
import { TRIAL_APPLICATION_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  id: z.string(),
  status: z.enum(TRIAL_APPLICATION_STATUSES),
});

export async function GET(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const applications = await prisma.trialApplication.findMany({
    orderBy: [{ status: "asc" }, { queuePosition: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ ok: true, data: applications });
}

export async function PUT(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Ön kayıt güncelleme verisi geçersiz." },
      { status: 400 },
    );
  }

  const current = await prisma.trialApplication.findUnique({
    where: { id: parsed.data.id },
  });

  if (!current) {
    return NextResponse.json({ ok: false, message: "Ön kayıt bulunamadı." }, { status: 404 });
  }

  const nextStatus = parsed.data.status;

  const updated = await prisma.$transaction(async (tx) => {
    if (current.status === "WAITLIST" && nextStatus !== "WAITLIST" && current.branchId && current.queuePosition != null) {
      await tx.trialApplication.updateMany({
        where: {
          branchId: current.branchId,
          status: "WAITLIST",
          queuePosition: { gt: current.queuePosition },
        },
        data: {
          queuePosition: { decrement: 1 },
        },
      });
    }

    let queuePosition: number | null = current.queuePosition;
    if (nextStatus === "WAITLIST") {
      if (current.branchId) {
        queuePosition = await getNextQueuePosition(current.branchId);
      }
    } else {
      queuePosition = null;
    }

    return tx.trialApplication.update({
      where: { id: current.id },
      data: {
        status: nextStatus,
        queuePosition,
      },
    });
  });

  return NextResponse.json({ ok: true, data: updated });
}
