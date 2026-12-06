import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { requireApiUser } from "@/lib/api-utils";
import { createImageVariants } from "@/lib/media-processing";
import { prisma } from "@/lib/prisma";

const uploadsDir = path.join(process.cwd(), "public", "uploads");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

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
    const ext = file.name.includes(".") ? `.${file.name.split(".").pop()?.toLowerCase()}` : "";
    if (!ALLOWED_MIME_TYPES.has(file.type) || !ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { ok: false, message: "Sadece JPG, PNG veya WebP görseller yüklenebilir." },
        { status: 400 },
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Dosya boyutu en fazla 5 MB olabilir." },
        { status: 400 },
      );
    }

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
