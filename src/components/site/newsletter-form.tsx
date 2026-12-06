"use client";

import { useState, useTransition } from "react";
import { Mail } from "lucide-react";

import { readJsonResponse } from "@/lib/read-json-response";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setIsError(false);

    startTransition(async () => {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const payload = await readJsonResponse<{ ok?: boolean; message?: string }>(response);
      if (!response.ok || !payload.ok) {
        setIsError(true);
        setStatus(payload.message ?? "Abonelik tamamlanamadı.");
        return;
      }

      setEmail("");
      setStatus(payload.message ?? "Bültene abone oldunuz.");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          E-posta adresi
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="E-posta adresiniz"
          className="w-full rounded-full border border-[var(--border)] bg-[var(--surface-strong)] px-4 py-2.5 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--primary)]"
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-contrast)] transition hover:opacity-90 disabled:opacity-60"
        >
          <Mail className="h-4 w-4" />
          {isPending ? "Kaydediliyor..." : "Abone Ol"}
        </button>
      </div>
      {status ? (
        <p className={`text-xs ${isError ? "text-red-500" : "text-[var(--primary-strong)]"}`}>
          {status}
        </p>
      ) : null}
    </form>
  );
}
