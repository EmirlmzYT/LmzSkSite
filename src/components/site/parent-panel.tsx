"use client";

import { useEffect, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { readJsonResponse } from "@/lib/read-json-response";

type ParentPanelResponse = {
  ok?: boolean;
  message?: string;
  data?: {
    parent: {
      id: string;
      fullName: string;
      phone: string;
      email: string | null;
    };
    athletes: Array<{
      id: string;
      fullName: string;
      branch: { name: string } | null;
      attendanceRecords: Array<{ id: string; sessionDate: string; status: string }>;
      duesRecords: Array<{ id: string; periodLabel: string; status: string; amountCents: number }>;
    }>;
    announcements: Array<{
      id: string;
      title: string;
      excerpt: string | null;
      publishedAt: string | null;
    }>;
  };
};

export function ParentPanel() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeRequested, setCodeRequested] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ParentPanelResponse["data"] | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadPanel = async () => {
    const response = await fetch("/api/veli/panel");
    const payload = await readJsonResponse<ParentPanelResponse>(response);
    if (!response.ok || !payload.ok || !payload.data) {
      setData(null);
      return;
    }
    setData(payload.data);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPanel();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const requestCode = () => {
    setError(null);
    setStatus(null);
    startTransition(async () => {
      const response = await fetch("/api/veli/auth/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const payload = await readJsonResponse<{ ok?: boolean; message?: string; devCode?: string }>(response);
      if (!response.ok || !payload.ok) {
        setError(payload.message ?? "Kod gönderimi başarısız.");
        return;
      }

      setCodeRequested(true);
      const devHint = payload.devCode ? ` (geliştirme kodu: ${payload.devCode})` : "";
      setStatus(`Doğrulama kodu gönderildi${devHint}`);
    });
  };

  const verifyCode = () => {
    setError(null);
    setStatus(null);
    startTransition(async () => {
      const response = await fetch("/api/veli/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const payload = await readJsonResponse<{ ok?: boolean; message?: string }>(response);
      if (!response.ok || !payload.ok) {
        setError(payload.message ?? "Doğrulama başarısız.");
        return;
      }

      setStatus("Giriş başarılı.");
      setCode("");
      await loadPanel();
    });
  };

  const logout = () => {
    startTransition(async () => {
      await fetch("/api/veli/auth/logout", { method: "POST" });
      setData(null);
      setCodeRequested(false);
      setStatus("Çıkış yapıldı.");
    });
  };

  if (data) {
    return (
      <div className="grid gap-6">
        <div className="panel-card flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[var(--muted)]">Veli</p>
            <h1 className="text-2xl font-bold tracking-[-0.02em]">{data.parent.fullName}</h1>
            <p className="text-sm text-[var(--muted)]">{data.parent.phone}</p>
          </div>
          <Button variant="ghost" onClick={logout} disabled={isPending}>
            Çıkış
          </Button>
        </div>

        <section className="panel-card grid gap-3">
          <h2 className="text-xl font-semibold">Öğrenci Takibi</h2>
          {data.athletes.length ? (
            data.athletes.map((athlete) => (
              <article key={athlete.id} className="rounded-xl border border-[var(--border)] p-4">
                <p className="text-base font-semibold">{athlete.fullName}</p>
                <p className="text-sm text-[var(--muted)]">{athlete.branch?.name ?? "Branş atanmamış"}</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">Devam</p>
                    <ul className="mt-2 space-y-1 text-sm">
                      {athlete.attendanceRecords.length ? (
                        athlete.attendanceRecords.slice(0, 3).map((item) => (
                          <li key={item.id}>
                            {new Intl.DateTimeFormat("tr-TR", { dateStyle: "short" }).format(new Date(item.sessionDate))} - {item.status}
                          </li>
                        ))
                      ) : (
                        <li>Henüz kayıt yok.</li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">Aidat Durumu</p>
                    <ul className="mt-2 space-y-1 text-sm">
                      {athlete.duesRecords.length ? (
                        athlete.duesRecords.slice(0, 3).map((item) => (
                          <li key={item.id}>
                            {item.periodLabel} - {item.status} ({(item.amountCents / 100).toLocaleString("tr-TR", { style: "currency", currency: "TRY" })})
                          </li>
                        ))
                      ) : (
                        <li>Henüz kayıt yok.</li>
                      )}
                    </ul>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <p className="text-sm text-[var(--muted)]">Tanımlı öğrenci bulunmuyor.</p>
          )}
        </section>

        <section className="panel-card grid gap-3">
          <h2 className="text-xl font-semibold">Duyurular</h2>
          {data.announcements.length ? (
            <ul className="grid gap-2 text-sm">
              {data.announcements.map((item) => (
                <li key={item.id} className="rounded-xl border border-[var(--border)] px-3 py-2">
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-[var(--muted)]">{item.excerpt ?? ""}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--muted)]">Yayınlanmış duyuru bulunmuyor.</p>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="panel-card grid gap-4 sm:max-w-xl">
      <h1 className="text-2xl font-bold tracking-[-0.02em]">Veli Paneli Girişi</h1>
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold">Telefon</span>
        <input
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
          placeholder="05xx xxx xx xx"
        />
      </label>
      {codeRequested ? (
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">Doğrulama Kodu</span>
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
            placeholder="6 haneli kod"
          />
        </label>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button onClick={requestCode} disabled={isPending || !phone.trim()}>
          Kod Gönder
        </Button>
        {codeRequested ? (
          <Button variant="accent" onClick={verifyCode} disabled={isPending || !code.trim()}>
            Giriş Yap
          </Button>
        ) : null}
      </div>
      {status ? <p className="text-sm text-emerald-700">{status}</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
