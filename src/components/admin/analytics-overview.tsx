"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { readJsonResponse } from "@/lib/read-json-response";

type AnalyticsSummary = {
  events30: number;
  events7: number;
  conversions30: number;
  topPaths: Array<{ path: string | null; count: number }>;
  topSources: Array<{ source: string | null; medium: string | null; campaign: string | null; count: number }>;
};

export function AnalyticsOverview() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    const response = await fetch("/api/admin/analytics");
    const payload = await readJsonResponse<{ ok?: boolean; message?: string; data?: AnalyticsSummary }>(response);
    setLoading(false);

    if (!response.ok || !payload.ok || !payload.data) {
      setError(payload.message ?? "Analitik verisi alınamadı.");
      return;
    }

    setData(payload.data);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-[-0.02em]">Analitik Özeti</h1>
        <Button variant="ghost" onClick={load} disabled={loading}>
          {loading ? "Yükleniyor..." : "Yenile"}
        </Button>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {data ? (
        <>
          <section className="grid gap-3 sm:grid-cols-3">
            <article className="panel-card">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">Son 30 Gün Sayfa Görüntüleme</p>
              <p className="mt-2 text-2xl font-bold">{data.events30}</p>
            </article>
            <article className="panel-card">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">Son 7 Gün Sayfa Görüntüleme</p>
              <p className="mt-2 text-2xl font-bold">{data.events7}</p>
            </article>
            <article className="panel-card">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">Ön Kayıt Dönüşüm (30g)</p>
              <p className="mt-2 text-2xl font-bold">{data.conversions30}</p>
            </article>
          </section>

          <section className="panel-card grid gap-3">
            <h2 className="text-xl font-semibold">En Çok Görüntülenen Sayfalar</h2>
            {data.topPaths.length ? (
              <ul className="grid gap-2 text-sm">
                {data.topPaths.map((item) => (
                  <li key={`${item.path}-${item.count}`} className="rounded-xl border border-[var(--border)] px-3 py-2">
                    {(item.path ?? "(bilinmiyor)")} - {item.count}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--muted)]">Veri bulunmuyor.</p>
            )}
          </section>

          <section className="panel-card grid gap-3">
            <h2 className="text-xl font-semibold">Kaynak / Medyum / Kampanya</h2>
            {data.topSources.length ? (
              <ul className="grid gap-2 text-sm">
                {data.topSources.map((item) => (
                  <li
                    key={`${item.source}-${item.medium}-${item.campaign}-${item.count}`}
                    className="rounded-xl border border-[var(--border)] px-3 py-2"
                  >
                    {(item.source ?? "doğrudan")} / {(item.medium ?? "-")} / {(item.campaign ?? "-")} - {item.count}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--muted)]">Veri bulunmuyor.</p>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
