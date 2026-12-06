import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getParentFromRequest } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const parent = await getParentFromRequest(request);
  if (!parent) {
    return NextResponse.json({ ok: false, message: "Veli oturumu bulunamadı." }, { status: 401 });
  }

  const [athletes, announcements] = await Promise.all([
    prisma.athlete.findMany({
      where: { parentId: parent.id },
      include: {
        branch: {
          select: { id: true, name: true, slug: true },
        },
        attendanceRecords: {
          orderBy: { sessionDate: "desc" },
          take: 12,
        },
        duesRecords: {
          orderBy: { createdAt: "desc" },
          take: 6,
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.announcement.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 8,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        publishedAt: true,
      },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    data: {
      parent: {
        id: parent.id,
        fullName: parent.fullName,
        phone: parent.phone,
        email: parent.email,
      },
      athletes,
      announcements,
    },
  });
}
