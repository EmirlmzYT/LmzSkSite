import type { Metadata } from "next";

import { env } from "@/lib/env";
import { getSiteLayoutData } from "@/lib/site-data";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
};

export async function buildPageMetadata({
  title,
  description,
  path,
}: PageMetadataInput): Promise<Metadata> {
  const { settings } = await getSiteLayoutData();
  const clubName = settings.clubName || "LMZSK Spor Kulübü";
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const baseUrl = env.SITE_URL.replace(/\/$/, "");
  const ogImageUrl = settings.logoUrl
    ? settings.logoUrl.startsWith("http")
      ? settings.logoUrl
      : `${baseUrl}${settings.logoUrl}`
    : `${baseUrl}/favicon.ico`;

  return {
    title,
    description,
    alternates: {
      canonical: cleanPath,
    },
    openGraph: {
      type: "website",
      title: `${title} | ${clubName}`,
      description,
      url: `${baseUrl}${cleanPath}`,
      siteName: clubName,
      locale: "tr_TR",
      images: [
        {
          url: ogImageUrl,
          alt: clubName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${clubName}`,
      description,
      images: [ogImageUrl],
    },
  };
}
