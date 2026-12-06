import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageIcon, LayoutGrid } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedAlbums, getSystemPageBySlug } from "@/lib/site-data";

const categoryOptions = [
  { key: "ALL", label: "Tümü" },
  { key: "GENERAL", label: "Genel" },
  { key: "BRANCH", label: "Branş" },
  { key: "EVENT", label: "Etkinlik" },
  { key: "ACHIEVEMENT", label: "Başarı" },
] as const;

type GalleryPageProps = {
  searchParams: Promise<{ kategori?: string }>;
};

export async function generateMetadata() {
  return buildPageMetadata({
    title: "Galeri",
    description:
      "Kulübün albüm ve görsel arşivini kategori filtreleriyle inceleyin.",
    path: "/galeri",
  });
}

export default async function GalleryPage({ searchParams }: GalleryPageProps) {
  const [{ page }, albums, params] = await Promise.all([
    getSystemPageBySlug("galeri"),
    getPublishedAlbums(),
    searchParams,
  ]);

  if (!page) {
    notFound();
  }

  const selectedCategory = (params.kategori || "ALL").toUpperCase();
  const filteredAlbums =
    selectedCategory === "ALL"
      ? albums
      : albums.filter((album) => album.category === selectedCategory);

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Kulüp Galerisi"
          title="Galeri"
          description={
            <RichContent
              html={page.content}
              fallback="Galeri açıklaması panelden düzenlenebilir."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          sideContent={
            <div className="space-y-4">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                Görsel Vitrin
              </p>
              <p className="text-sm leading-7 text-[var(--muted)]">
                Albümler kategori bazlı filtrelenebilir ve editoryal akışla sunulur.
              </p>
            </div>
          }
          metrics={[
            { icon: LayoutGrid, label: "Albüm", value: `${filteredAlbums.length}`, hint: "Filtrelenmiş koleksiyon" },
            {
              icon: ImageIcon,
              label: "Toplam Görsel",
              value: `${filteredAlbums.reduce((total, album) => total + album.images.length, 0)}`,
              hint: "Canlı medya arşivi",
            },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          {categoryOptions.map((option) => {
            const isActive = selectedCategory === option.key;
            const href = option.key === "ALL" ? "/galeri" : `/galeri?kategori=${option.key}`;
            return (
              <Link
                key={option.key}
                href={href}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] ${
                  isActive
                    ? "border-[var(--border-strong)] bg-[var(--surface-soft)]"
                    : "border-[var(--border)]"
                }`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>

        <div className="grid gap-4">
          {filteredAlbums.length ? (
            filteredAlbums.map((album, albumIndex) => (
              <article key={album.id} className="panel-card">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                      Albüm {String(albumIndex + 1).padStart(2, "0")} • {album.category}
                    </p>
                    <h2 className="mt-2 text-xl font-semibold sm:text-2xl">{album.title}</h2>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                      {album.description || "Albüm açıklaması yok."}
                    </p>
                  </div>

                  <span className="rounded-full border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_76%,transparent)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
                    {album.images.length} Görsel
                  </span>
                </div>

                {album.images.length ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {album.images.map((image, index) => (
                      <Image
                        key={image.id}
                        src={image.url}
                        alt={image.alt || image.title || album.title}
                        width={1200}
                        height={900}
                        unoptimized
                        className={`w-full rounded-2xl border border-[var(--border)] object-cover ${
                          index % 4 === 0 ? "h-52 sm:h-64" : index % 3 === 0 ? "h-44 sm:h-52" : "h-48 sm:h-56"
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-[var(--muted)]">Bu albümde görsel bulunmuyor.</p>
                )}
              </article>
            ))
          ) : (
            <article className="panel-card">
              <p className="text-sm text-[var(--muted)]">Bu kategoride yayınlanmış albüm bulunmuyor.</p>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
