import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { ATTENDANCE_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  athleteId: z.string(),
  sessionDate: z.string(),
  status: z.enum(ATTENDANCE_STATUSES),
  note: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const records = await prisma.attendanceRecord.findMany({
    include: {
      athlete: {
        include: {
          parent: { select: { id: true, fullName: true } },
        },
      },
    },
    orderBy: { sessionDate: "desc" },
    take: 200,
  });

  return NextResponse.json({ ok: true, data: records });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const parsed = createSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Yoklama verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const record = await prisma.attendanceRecord.create({
    data: {
      athleteId: payload.athleteId,
      sessionDate: new Date(payload.sessionDate),
      status: payload.status,
      note: payload.note?.trim() || null,
    },
  });

  return NextResponse.json({ ok: true, data: record });
}
