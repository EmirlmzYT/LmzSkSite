import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { DUES_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const upsertSchema = z.object({
  id: z.string().optional(),
  athleteId: z.string(),
  periodLabel: z.string().min(2),
  amountCents: z.coerce.number().int().min(0),
  status: z.enum(DUES_STATUSES),
  dueDate: z.string().optional().nullable(),
  paidAt: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const records = await prisma.duesRecord.findMany({
    include: {
      athlete: {
        include: {
          parent: {
            select: { id: true, fullName: true, phone: true },
          },
        },
      },
    },
    orderBy: [{ periodLabel: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ ok: true, data: records });
}

export async function PUT(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const parsed = upsertSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Aidat verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const data = {
    athleteId: payload.athleteId,
    periodLabel: payload.periodLabel,
    amountCents: payload.amountCents,
    status: payload.status,
    dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
    paidAt: payload.paidAt ? new Date(payload.paidAt) : null,
    note: payload.note?.trim() || null,
    updatedById: auth.user?.id ?? null,
  };

  const saved = payload.id
    ? await prisma.duesRecord.update({ where: { id: payload.id }, data })
    : await prisma.duesRecord.create({ data });

  return NextResponse.json({ ok: true, data: saved });
}
