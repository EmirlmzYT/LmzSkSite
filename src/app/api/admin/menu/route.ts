import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { MENU_ITEM_TYPES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const menuSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().optional().nullable(),
      label: z.string().min(1),
      href: z.string().min(1),
      itemType: z.enum(MENU_ITEM_TYPES).default("CUSTOM_URL"),
      order: z.number().int().min(0),
      isVisible: z.boolean().default(true),
      pageId: z.string().optional().nullable(),
      branchId: z.string().optional().nullable(),
    }),
  ),
});

export async function PUT(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const parsed = menuSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Menü verisi geçersiz." }, { status: 400 });
  }

  const existing = await prisma.menuItem.findMany({ select: { id: true } });
  const existingIds = new Set(existing.map((item) => item.id));
  const persistedIds: string[] = [];

  for (const item of parsed.data.items) {
    if (item.id && existingIds.has(item.id)) {
      const updated = await prisma.menuItem.update({
        where: { id: item.id },
        data: {
          label: item.label,
          href: item.href,
          itemType: item.itemType,
          order: item.order,
          isVisible: item.isVisible,
          pageId: item.pageId,
          branchId: item.branchId,
        },
      });
      persistedIds.push(updated.id);
      continue;
    }

    const created = await prisma.menuItem.create({
      data: {
        label: item.label,
        href: item.href,
        itemType: item.itemType,
        order: item.order,
        isVisible: item.isVisible,
        pageId: item.pageId,
        branchId: item.branchId,
      },
    });
    persistedIds.push(created.id);
  }

  await prisma.menuItem.deleteMany({
    where: {
      id: {
        notIn: persistedIds,
      },
    },
  });

  const saved = await prisma.menuItem.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ ok: true, data: saved });
}
