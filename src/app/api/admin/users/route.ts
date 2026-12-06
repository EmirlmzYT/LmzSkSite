import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/api-utils";
import { hashPassword } from "@/lib/auth";
import { USER_ROLES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(USER_ROLES).default("ADMIN"),
});

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request, "KULUP_YONETICISI");
  if (auth.error) return auth.error;

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ ok: true, data: users });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request, "KULUP_YONETICISI");
  if (auth.error) return auth.error;

  const parsed = createUserSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Kullanıcı verisi geçersiz." }, { status: 400 });
  }

  const payload = parsed.data;
  const created = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      passwordHash: await hashPassword(payload.password),
      role: payload.role,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ ok: true, data: created });
}
