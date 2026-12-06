"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <section className="page-shell py-20">
      <div className="panel-card mx-auto max-w-2xl text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold tracking-wide sm:text-5xl">
          Beklenmeyen Bir Hata Oluştu
        </h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)] sm:text-base">
          Sayfa yüklenirken teknik bir sorun yaşandı. Lütfen tekrar deneyin veya ana sayfaya dönün.
        </p>
        {error.digest ? (
          <p className="mt-2 text-xs text-[var(--muted)]">Hata Kodu: {error.digest}</p>
        ) : null}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-3 text-sm font-semibold text-[var(--primary-contrast)] transition hover:opacity-90"
          >
            <RefreshCw className="h-4 w-4" />
            Tekrar Dene
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface-soft)]"
          >
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    </section>
  );
}
