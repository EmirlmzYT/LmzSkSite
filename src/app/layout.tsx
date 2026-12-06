import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";

import { AnalyticsTracker } from "@/components/site/analytics-tracker";
import { RootShell } from "@/components/site/root-shell";
import { ThemeProvider } from "@/components/site/theme-provider";
import { env } from "@/lib/env";
import { getSiteLayoutData } from "@/lib/site-data";

import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteLayoutData();
  const clubName = settings.clubName || "LMZSK Spor Kulübü";
  const description =
    settings.slogan ||
    `${clubName} resmî web sitesi. Branşlar, duyurular, galeri ve iletişim modülleriyle yönetilebilir altyapı.`;

  const baseUrl = env.SITE_URL.replace(/\/$/, "");
  const ogImageUrl = settings.logoUrl
    ? settings.logoUrl.startsWith("http")
      ? settings.logoUrl
      : `${baseUrl}${settings.logoUrl}`
    : `${baseUrl}/favicon.ico`;

  return {
    metadataBase: new URL(env.SITE_URL),
    title: {
      default: clubName,
      template: `%s | ${clubName}`,
    },
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: clubName,
      description,
      type: "website",
      siteName: clubName,
      locale: "tr_TR",
      url: env.SITE_URL,
      images: [{ url: ogImageUrl, alt: clubName }],
    },
    twitter: {
      card: "summary_large_image",
      title: clubName,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const layoutData = await getSiteLayoutData();
  const shellSettings = {
    clubName: layoutData.settings.clubName,
    showClubName: layoutData.settings.showClubName,
    logoUrl: layoutData.settings.logoUrl,
    darkLogoUrl: layoutData.settings.darkLogoUrl,
    address: layoutData.settings.address,
    phone: layoutData.settings.phone,
    whatsappPhone: layoutData.settings.whatsappPhone,
    contactEmail: layoutData.settings.contactEmail,
  };
  const shellMenuItems = layoutData.menuItems.map((item) => ({
    id: item.id,
    label: item.label,
    href: item.href,
    isVisible: item.isVisible,
  }));
  const organizationJsonLd = buildOrganizationJsonLd({
    siteUrl: env.SITE_URL,
    clubName: layoutData.settings.clubName,
    slogan: layoutData.settings.slogan,
    phone: layoutData.settings.phone,
    email: layoutData.settings.contactEmail,
    address: layoutData.settings.address,
  });

  return (
    <html
      lang="tr"
      data-visual-style={layoutData.settings.visualStyle === "CORPORATE" ? "corporate" : "sportive"}
      className={`${jakarta.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <ThemeProvider>
          <AnalyticsTracker />
          <RootShell settings={shellSettings} menuItems={shellMenuItems}>
            {children}
          </RootShell>
        </ThemeProvider>
      </body>
    </html>
  );
}

function buildOrganizationJsonLd({
  siteUrl,
  clubName,
  slogan,
  phone,
  email,
  address,
}: {
  siteUrl: string;
  clubName: string;
  slogan: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
}) {
  const cleanSiteUrl = siteUrl.endsWith("/") ? siteUrl.slice(0, -1) : siteUrl;
  return {
    "@context": "https://schema.org",
    "@type": "SportsClub",
    name: clubName || "LMZSK Spor Kulübü",
    url: cleanSiteUrl,
    description: slogan || undefined,
    telephone: phone || undefined,
    email: email || undefined,
    address: address
      ? {
          "@type": "PostalAddress",
          streetAddress: address,
        }
      : undefined,
  };
}
