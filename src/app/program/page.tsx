import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarRange, Clock3, Download, Filter } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { RichContent } from "@/components/site/rich-content";
import { env } from "@/lib/env";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedBranchesWithDetails, getSystemPageBySlug } from "@/lib/site-data";

const dayOrder: Record<string, number> = {
  pazartesi: 1,
  sali: 2,
  çarşamba: 3,
  carsamba: 3,
  perşembe: 4,
  persembe: 4,
  cuma: 5,
  cumartesi: 6,
  pazar: 7,
};

type ProgramPageProps = {
  searchParams: Promise<{ brans?: string }>;
};

export async function generateMetadata() {
  return buildPageMetadata({
    title: "Program",
    description:
      "Branş bazlı antrenman günleri, saatleri ve konum bilgilerini tek sayfada filtreleyin.",
    path: "/program",
  });
}

function getGoogleSubscribeLink(branchSlug?: string) {
  const base = env.SITE_URL.replace(/\/$/, "");
  const icsUrl = `${base}/api/takvim/ics${branchSlug ? `?brans=${branchSlug}` : ""}`;
  return `https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(icsUrl)}`;
}

export default async function ProgramPage({ searchParams }: ProgramPageProps) {
  const [{ page }, branches, params] = await Promise.all([
    getSystemPageBySlug("program"),
    getPublishedBranchesWithDetails(),
    searchParams,
  ]);

  if (!page) {
    notFound();
  }

  const selectedBranchSlug = params.brans ?? "all";
  const scheduleRows = branches
    .flatMap((branch) =>
      branch.scheduleItems.map((item) => ({
        id: item.id,
        branchName: branch.name,
        branchSlug: branch.slug,
        dayLabel: item.dayLabel,
        startTime: item.startTime,
        endTime: item.endTime,
        location: item.location,
        note: item.note,
      })),
    )
    .filter((row) => (selectedBranchSlug === "all" ? true : row.branchSlug === selectedBranchSlug))
    .sort((a, b) => {
      const leftKey = dayOrder[a.dayLabel.trim().toLowerCase()] ?? 99;
      const rightKey = dayOrder[b.dayLabel.trim().toLowerCase()] ?? 99;
      if (leftKey !== rightKey) return leftKey - rightKey;
      return a.startTime.localeCompare(b.startTime);
    });

  const icsLink = selectedBranchSlug === "all" ? "/api/takvim/ics" : `/api/takvim/ics?brans=${selectedBranchSlug}`;
  const googleLink = getGoogleSubscribeLink(selectedBranchSlug === "all" ? undefined : selectedBranchSlug);

  return (
    <section className="page-shell py-12 sm:py-14">
      <div className="layout-rhythm">
        <PageHero
          badge="Antrenman Programı"
          title="Program"
          description={
            <RichContent
              html={page.content}
              fallback="Branşlara göre antrenman gün ve saatlerini bu listeden takip edebilirsiniz."
              className="prose max-w-none text-sm text-[var(--foreground)] sm:text-base"
            />
          }
          metrics={[
            { icon: CalendarRange, label: "Branş", value: String(branches.length), hint: "Yayındaki branşlar" },
            { icon: Filter, label: "Filtre", value: selectedBranchSlug === "all" ? "Tümü" : "Aktif", hint: "Branş seçimi" },
            { icon: Clock3, label: "Toplam Seans", value: String(scheduleRows.length), hint: "Filtrelenmiş liste" },
          ]}
        />

        <section className="panel-card">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Link
              href="/program"
              className={`rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] ${
                selectedBranchSlug === "all"
                  ? "border-[var(--border-strong)] bg-[var(--surface-soft)]"
                  : "border-[var(--border)]"
              }`}
            >
              Tümü
            </Link>
            {branches.map((branch) => (
              <Link
                key={branch.id}
                href={`/program?brans=${branch.slug}`}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] ${
                  selectedBranchSlug === branch.slug
                    ? "border-[var(--border-strong)] bg-[var(--surface-soft)]"
                    : "border-[var(--border)]"
                }`}
              >
                {branch.name}
              </Link>
            ))}
            <a
              href={icsLink}
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em]"
            >
              <Download className="h-3.5 w-3.5" />
              ICS İndir
            </a>
            <a
              href={googleLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em]"
            >
              Google Takvime Ekle
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="px-3 py-2 text-left">Branş</th>
                  <th className="px-3 py-2 text-left">Gün</th>
                  <th className="px-3 py-2 text-left">Saat</th>
                  <th className="px-3 py-2 text-left">Konum</th>
                  <th className="px-3 py-2 text-left">Not</th>
                </tr>
              </thead>
              <tbody>
                {scheduleRows.length ? (
                  scheduleRows.map((row) => (
                    <tr key={row.id} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-3 py-3 font-semibold">{row.branchName}</td>
                      <td className="px-3 py-3">{row.dayLabel}</td>
                      <td className="px-3 py-3">
                        {row.startTime} - {row.endTime}
                      </td>
                      <td className="px-3 py-3">{row.location || "-"}</td>
                      <td className="px-3 py-3">{row.note || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-[var(--muted)]">
                      Bu filtrede gösterilecek program bulunmuyor.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  );
}
