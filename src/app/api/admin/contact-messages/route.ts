import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { CONTACT_MESSAGE_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  id: z.string(),
  status: z.enum(CONTACT_MESSAGE_STATUSES),
});

export async function GET(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ ok: true, data: messages });
}

export async function PUT(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Mesaj güncelleme verisi geçersiz." }, { status: 400 });
  }

  const updated = await prisma.contactMessage.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ ok: true, data: updated });
}
