import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { requireApiUser } from "@/lib/api-utils";
import { createImageVariants } from "@/lib/media-processing";
import { prisma } from "@/lib/prisma";

const uploadsDir = path.join(process.cwd(), "public", "uploads");

export async function GET(request: NextRequest) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const files = await prisma.mediaAsset.findMany({
    include: {
      variants: {
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ ok: true, data: files });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const formData = await request.formData();
  const files = formData.getAll("file").filter((item): item is File => item instanceof File);

  if (!files.length) {
    return NextResponse.json({ ok: false, message: "Dosya bulunamadı." }, { status: 400 });
  }

  await mkdir(uploadsDir, { recursive: true });

  const createdAssets = [];
  for (const file of files) {
    const ext = file.name.includes(".") ? `.${file.name.split(".").pop()}` : "";
    const generatedName = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const fileName = `${generatedName}${ext}`;
    const relativePath = path.join("uploads", fileName);
    const fullPath = path.join(process.cwd(), "public", relativePath);
    const bytes = Buffer.from(await file.arrayBuffer());

    await writeFile(fullPath, bytes);

    const created = await prisma.mediaAsset.create({
      data: {
        fileName,
        originalName: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        relativePath,
        url: `/${relativePath.replace(/\\/g, "/")}`,
        uploadedById: auth.user?.id,
      },
    });

    if ((file.type || "").startsWith("image/")) {
      await createImageVariants({
        mediaAssetId: created.id,
        originalBuffer: bytes,
        baseFileName: generatedName,
      });
    }

    const withVariants = await prisma.mediaAsset.findUnique({
      where: { id: created.id },
      include: { variants: true },
    });

    if (withVariants) {
      createdAssets.push(withVariants);
    }
  }

  return NextResponse.json({ ok: true, data: createdAssets });
}
