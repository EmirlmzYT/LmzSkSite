import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { VISUAL_STYLES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  clubName: z.string().min(2),
  showClubName: z.boolean().optional(),
  visualStyle: z.enum(VISUAL_STYLES).optional(),
  slogan: z.string().optional().nullable(),
  logoUrl: z.string().optional().nullable(),
  darkLogoUrl: z.string().optional().nullable(),
  contactEmail: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  whatsappPhone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  heroTitle: z.string().optional().nullable(),
  heroSubtitle: z.string().optional().nullable(),
});

export async function PUT(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const parsed = settingsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Geçersiz ayar verisi." }, { status: 400 });
  }

  const updated = await prisma.siteSetting.update({
    where: { singletonKey: "default" },
    data: parsed.data,
  });

  return NextResponse.json({ ok: true, data: updated });
}
