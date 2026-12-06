"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { readJsonResponse } from "@/lib/read-json-response";

export function LoginForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const payload = await readJsonResponse<{ ok?: boolean; message?: string }>(response);
      if (!response.ok || !payload.ok) {
        setError(payload.message ?? "Giriş başarısız.");
        return;
      }

      router.refresh();
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="hero-gradient mx-auto mt-10 flex w-full max-w-md flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/95 p-6 shadow-[0_26px_70px_-45px_rgba(9,32,38,0.45)]"
    >
      <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
        <ShieldCheck className="h-3.5 w-3.5" />
        Güvenli Giriş
      </p>
      <h1 className="text-2xl font-bold">Yönetim Girişi</h1>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">E-posta</span>
        <input
          className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm transition focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_35%,transparent)]"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          required
          autoComplete="email"
        />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Şifre</span>
        <input
          className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm transition focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_35%,transparent)]"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          type="password"
          required
          autoComplete="current-password"
        />
      </label>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Button
        type="submit"
        disabled={isPending}
        className="gap-2"
      >
        <Lock className="h-4 w-4" />
        {isPending ? "Giriş yapılıyor..." : "Giriş Yap"}
      </Button>
    </form>
  );
}
