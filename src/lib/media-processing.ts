import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

import { prisma } from "@/lib/prisma";

const uploadsDir = path.join(process.cwd(), "public", "uploads");

const VARIANTS = [
  { key: "sm", width: 480 },
  { key: "md", width: 960 },
  { key: "lg", width: 1440 },
] as const;

export async function createImageVariants(params: {
  mediaAssetId: string;
  originalBuffer: Buffer;
  baseFileName: string;
  focalX?: number | null;
  focalY?: number | null;
}) {
  await mkdir(uploadsDir, { recursive: true });

  const image = sharp(params.originalBuffer, { failOn: "none" });
  const metadata = await image.metadata();

  const variants = await Promise.all(
    VARIANTS.map(async (variant) => {
      const variantFileName = `${params.baseFileName}-${variant.key}.webp`;
      const relativePath = path.join("uploads", variantFileName);
      const fullPath = path.join(process.cwd(), "public", relativePath);
      const transformed = await sharp(params.originalBuffer)
        .resize({
          width: variant.width,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toBuffer();

      await writeFile(fullPath, transformed);

      return {
        mediaAssetId: params.mediaAssetId,
        variantKey: variant.key,
        width: metadata.width ?? null,
        height: metadata.height ?? null,
        format: "webp",
        size: transformed.length,
        relativePath,
        url: `/${relativePath.replace(/\\/g, "/")}`,
        focalX: params.focalX ?? null,
        focalY: params.focalY ?? null,
      };
    }),
  );

  await prisma.mediaVariant.createMany({ data: variants });
  return variants;
}
