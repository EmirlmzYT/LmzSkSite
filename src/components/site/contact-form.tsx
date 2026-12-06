"use client";

import { useState, useTransition } from "react";
import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { readJsonResponse } from "@/lib/read-json-response";

type FormState = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  website: string;
};

const initialState: FormState = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  website: "",
};

export function ContactForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setIsError(false);

    startTransition(async () => {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = await readJsonResponse<{ ok?: boolean; message?: string }>(response);
      if (!response.ok || !payload.ok) {
        setIsError(true);
        setStatus(payload.message ?? "Mesaj gönderilemedi.");
        return;
      }

      setForm(initialState);
      setStatus("Mesajınız başarıyla alındı.");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(event) => setForm((prev) => ({ ...prev, website: event.target.value }))}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Ad Soyad"
          value={form.name}
          onChange={(name) => setForm({ ...form, name })}
          required
        />
        <Input
          label="E-posta"
          type="email"
          value={form.email}
          onChange={(email) => setForm({ ...form, email })}
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-[0.9fr_1.1fr]">
        <Input label="Telefon" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
        <Input label="Konu" value={form.subject} onChange={(subject) => setForm({ ...form, subject })} />
      </div>

      <label className="grid gap-1.5">
        <span className="text-sm font-semibold tracking-[0.01em]">Mesaj</span>
        <div className="rounded-[1.45rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_76%,transparent)] px-4 py-3 transition focus-within:border-[var(--border-strong)] focus-within:bg-[var(--surface)] focus-within:shadow-[0_18px_36px_-28px_color-mix(in_srgb,var(--primary)_70%,transparent)]">
          <textarea
            rows={6}
            className="w-full resize-y bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            placeholder="Mesajınızı yazın..."
            value={form.message}
            onChange={(event) => setForm({ ...form, message: event.target.value })}
            required
          />
        </div>
      </label>

      {status ? (
        <p
          className={`rounded-xl border px-3 py-2 text-sm ${
            isError
              ? "border-red-300 bg-red-50 text-red-700"
              : "border-emerald-300 bg-emerald-50 text-emerald-700"
          }`}
        >
          {status}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="w-full justify-center gap-2 sm:w-auto" disabled={isPending}>
        <Send className="h-4 w-4" />
        {isPending ? "Gönderiliyor..." : "Mesaj Gönder"}
      </Button>
    </form>
  );
}

function Input({
  label,
  type = "text",
  value,
  onChange,
  required = false,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold tracking-[0.01em]">{label}</span>
      <div className="rounded-[1.45rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_76%,transparent)] px-4 py-3 transition focus-within:border-[var(--border-strong)] focus-within:bg-[var(--surface)] focus-within:shadow-[0_18px_36px_-28px_color-mix(in_srgb,var(--primary)_70%,transparent)]">
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
          required={required}
        />
      </div>
    </label>
  );
}
