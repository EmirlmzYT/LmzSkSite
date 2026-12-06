import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { sendWhatsappNotification } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  branchId: z.string().optional(),
  message: z.string().min(5),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Bildirim verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const parents = await prisma.parent.findMany({
    where: payload.branchId
      ? {
          athletes: {
            some: {
              branchId: payload.branchId,
            },
          },
        }
      : undefined,
    select: { id: true, phone: true },
  });

  let sent = 0;
  let failed = 0;
  for (const parent of parents) {
    const result = await sendWhatsappNotification({
      phone: parent.phone,
      template: "program_change",
      message: payload.message,
      payload: {
        parentId: parent.id,
        branchId: payload.branchId ?? null,
      },
    });
    if (result.ok) {
      sent += 1;
    } else {
      failed += 1;
    }
  }

  return NextResponse.json({ ok: true, sent, failed, total: parents.length });
}
