import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  branchId: z.string(),
  maxActiveApplications: z.number().int().positive().nullable(),
  waitingEnabled: z.boolean().default(true),
});

export async function GET(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const capacities = await prisma.branchCapacity.findMany({
    include: {
      branch: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });
  capacities.sort((a, b) => a.branch.name.localeCompare(b.branch.name, "tr"));
  return NextResponse.json({ ok: true, data: capacities });
}

export async function PUT(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Kontenjan verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const updated = await prisma.branchCapacity.upsert({
    where: { branchId: payload.branchId },
    update: {
      maxActiveApplications: payload.maxActiveApplications,
      waitingEnabled: payload.waitingEnabled,
    },
    create: {
      branchId: payload.branchId,
      maxActiveApplications: payload.maxActiveApplications,
      waitingEnabled: payload.waitingEnabled,
    },
    include: {
      branch: { select: { id: true, name: true, slug: true } },
    },
  });

  return NextResponse.json({ ok: true, data: updated });
}
