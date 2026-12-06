import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-shell py-16">
      <div className="panel-card text-center">
        <h1 className="text-4xl font-bold">Sayfa Bulunamadı</h1>
        <p className="mt-3 text-[var(--muted)]">
          Aradiginiz içerik taslakta olabilir veya kaldırılmış olabilir.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-xl bg-[var(--primary)] px-4 py-2 font-semibold text-[var(--primary-contrast)]"
        >
          Anasayfaya Dön
        </Link>
      </div>
    </section>
  );
}
