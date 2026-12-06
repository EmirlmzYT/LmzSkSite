"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { trackAnalyticsEvent } from "@/lib/analytics-client";
import { readJsonResponse } from "@/lib/read-json-response";

type TrialFormState = {
  fullName: string;
  birthYear: string;
  guardianName: string;
  phone: string;
  email: string;
  branchInterest: string;
  experienceLevel: string;
  preferredDays: string;
  message: string;
};

const initialState: TrialFormState = {
  fullName: "",
  birthYear: "",
  guardianName: "",
  phone: "",
  email: "",
  branchInterest: "",
  experienceLevel: "",
  preferredDays: "",
  message: "",
};

type BranchOption = {
  id: string;
  name: string;
  slug: string;
};

export function TrialApplicationForm({ branches }: { branches: BranchOption[] }) {
  const [form, setForm] = useState<TrialFormState>(initialState);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const sortedBranches = useMemo(
    () => [...branches].sort((a, b) => a.name.localeCompare(b.name, "tr")),
    [branches],
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setIsError(false);

    startTransition(async () => {
      const query = new URLSearchParams(window.location.search);
      const response = await fetch("/api/on-kayit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          birthYear: Number(form.birthYear),
          guardianName: form.guardianName,
          phone: form.phone,
          email: form.email,
          branchInterest: form.branchInterest,
          experienceLevel: form.experienceLevel,
          preferredDays: form.preferredDays,
          message: form.message,
          utmSource: query.get("utm_source"),
          utmMedium: query.get("utm_medium"),
          utmCampaign: query.get("utm_campaign"),
          utmTerm: query.get("utm_term"),
          utmContent: query.get("utm_content"),
        }),
      });

      const payload = await readJsonResponse<{
        ok?: boolean;
        message?: string;
        queueStatus?: "ACCEPTED" | "WAITLIST";
        queuePosition?: number | null;
      }>(response);
      if (!response.ok || !payload.ok) {
        setIsError(true);
        setStatus(payload.message ?? "Başvuru gönderilemedi.");
        return;
      }

      setForm(initialState);
      if (payload.queueStatus === "WAITLIST") {
        const queueText = payload.queuePosition
          ? ` Bekleme sırası: ${payload.queuePosition}.`
          : "";
        setStatus(`Ön kaydınız bekleme listesine alındı.${queueText}`);
      } else {
        setStatus("Ön kaydınız alındı. Ekibimiz en kısa sürede sizinle iletişime geçecek.");
      }

      await trackAnalyticsEvent({
        eventType: "pre_registration_submitted",
        path: "/on-kayit",
        metadata: {
          queueStatus: payload.queueStatus,
          queuePosition: payload.queuePosition,
          branchInterest: form.branchInterest,
        },
      });
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Sporcu Adı Soyadı"
          value={form.fullName}
          onChange={(fullName) => setForm({ ...form, fullName })}
          required
        />
        <Input
          label="Doğum Yılı"
          type="number"
          value={form.birthYear}
          onChange={(birthYear) => setForm({ ...form, birthYear })}
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Veli Adı Soyadı"
          value={form.guardianName}
          onChange={(guardianName) => setForm({ ...form, guardianName })}
          required
        />
        <Input
          label="Telefon"
          value={form.phone}
          onChange={(phone) => setForm({ ...form, phone })}
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="E-posta (opsiyonel)"
          type="email"
          value={form.email}
          onChange={(email) => setForm({ ...form, email })}
        />
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold tracking-[0.01em]">İlgilenilen Branş</span>
          <div className="rounded-[1.45rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_76%,transparent)] px-4 py-3 transition focus-within:border-[var(--border-strong)] focus-within:bg-[var(--surface)] focus-within:shadow-[0_18px_36px_-28px_color-mix(in_srgb,var(--primary)_70%,transparent)]">
            <select
              value={form.branchInterest}
              onChange={(event) => setForm({ ...form, branchInterest: event.target.value })}
              className="w-full bg-transparent text-sm outline-none"
              required
            >
              <option value="">Branş seçin</option>
              {sortedBranches.map((branch) => (
                <option key={branch.id} value={branch.name}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Deneyim Seviyesi"
          value={form.experienceLevel}
          onChange={(experienceLevel) => setForm({ ...form, experienceLevel })}
          placeholder="Örn: Başlangıç"
        />
        <Input
          label="Tercih Edilen Günler"
          value={form.preferredDays}
          onChange={(preferredDays) => setForm({ ...form, preferredDays })}
          placeholder="Örn: Hafta içi akşam"
        />
      </div>

      <label className="grid gap-1.5">
        <span className="text-sm font-semibold tracking-[0.01em]">Not</span>
        <div className="rounded-[1.45rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_76%,transparent)] px-4 py-3 transition focus-within:border-[var(--border-strong)] focus-within:bg-[var(--surface)] focus-within:shadow-[0_18px_36px_-28px_color-mix(in_srgb,var(--primary)_70%,transparent)]">
          <textarea
            rows={4}
            className="w-full resize-y bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            placeholder="Eklemek istediğiniz not..."
            value={form.message}
            onChange={(event) => setForm({ ...form, message: event.target.value })}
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

      <label className="flex items-start gap-2.5 text-xs leading-5 text-[var(--muted)]">
        <input type="checkbox" required className="mt-1 h-4 w-4 accent-[var(--primary)]" />
        <span>
          <Link href="/kvkk" className="underline hover:text-[var(--foreground)]">
            KVKK Aydınlatma Metni
          </Link>
          &apos;ni okudum ve onaylıyorum. 18 yaşından küçük sporcular için veli/vasi izni ile
          başvuru yapıldığını beyan ederim.
        </span>
      </label>

      <Button type="submit" size="lg" className="w-full justify-center gap-2 sm:w-auto" disabled={isPending}>
        {isPending ? <Send className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
        {isPending ? "Gönderiliyor..." : "Ön Kaydı Gönder"}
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
  placeholder,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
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
          placeholder={placeholder}
        />
      </div>
    </label>
  );
}
