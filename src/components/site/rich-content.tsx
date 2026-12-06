type RichContentProps = {
  html?: string | null;
  className?: string;
  fallback?: string;
};

export function RichContent({ html, className, fallback }: RichContentProps) {
  const normalizedHtml = normalizeRichText(html);

  if (!normalizedHtml) {
    return (
      <p className={className ?? "text-[var(--muted)]"}>
        {fallback ?? "Bu alan panelden düzenlenebilir."}
      </p>
    );
  }

  return (
    <div
      className={className ?? "prose max-w-none prose-headings:font-semibold"}
      // Sadece yetkili panelden girilen içerik yayınlandığı varsayılır.
      dangerouslySetInnerHTML={{ __html: normalizedHtml }}
    />
  );
}

function normalizeRichText(html?: string | null) {
  if (!html) {
    return "";
  }

  const textOnly = html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/<[^>]+>/g, "")
    .trim();

  return textOnly ? html : "";
}
