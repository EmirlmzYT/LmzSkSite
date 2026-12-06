"use client";

import { useEffect, useMemo, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { readJsonResponse } from "@/lib/read-json-response";

type Branch = { id: string; name: string; slug: string };
type BranchCapacity = {
  id: string;
  branchId: string;
  maxActiveApplications: number | null;
  waitingEnabled: boolean;
};

type Trial = {
  id: string;
  fullName: string;
  guardianName: string;
  branchInterest: string;
  status: string;
  queuePosition: number | null;
};

type DraftCapacity = {
  value: string;
  waitingEnabled: boolean;
};

export function CapacityManager() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [trials, setTrials] = useState<Trial[]>([]);
  const [drafts, setDrafts] = useState<Record<string, DraftCapacity>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const waitlist = useMemo(
    () =>
      trials
        .filter((item) => item.status === "WAITLIST")
        .sort((a, b) => (a.queuePosition ?? 9999) - (b.queuePosition ?? 9999)),
    [trials],
  );

  const load = async () => {
    const [sessionRes, capacityRes, trialRes] = await Promise.all([
      fetch("/api/auth/session"),
      fetch("/api/admin/branch-capacity"),
      fetch("/api/admin/trial-applications"),
    ]);

    const sessionPayload = await readJsonResponse<{ ok?: boolean; data?: { branches?: Branch[] } }>(sessionRes);
    const capacityPayload = await readJsonResponse<{ ok?: boolean; data?: BranchCapacity[] }>(capacityRes);
    const trialPayload = await readJsonResponse<{ ok?: boolean; data?: Trial[] }>(trialRes);

    const nextBranches = sessionPayload.data?.branches ?? [];
    const capacityMap = Object.fromEntries((capacityPayload.data ?? []).map((item) => [item.branchId, item]));

    setBranches(nextBranches);
    setTrials(trialPayload.data ?? []);
    setDrafts(
      Object.fromEntries(
        nextBranches.map((branch) => {
          const capacity = capacityMap[branch.id];
          return [
            branch.id,
            {
              value: capacity?.maxActiveApplications?.toString() ?? "",
              waitingEnabled: capacity?.waitingEnabled ?? true,
            },
          ];
        }),
      ),
    );
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const saveCapacity = (branchId: string) => {
    const draft = drafts[branchId];
    if (!draft) return;

    setError(null);
    setStatus(null);
    startTransition(async () => {
      const response = await fetch("/api/admin/branch-capacity", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId,
          maxActiveApplications: draft.value.trim() ? Number(draft.value) : null,
          waitingEnabled: draft.waitingEnabled,
        }),
      });
      const payload = await readJsonResponse<{ ok?: boolean; message?: string }>(response);
      if (!response.ok || !payload.ok) {
        setError(payload.message ?? "Kaydetme işlemi başarısız.");
        return;
      }

      setStatus("Kontenjan güncellendi.");
      await load();
    });
  };

  const promote = (id: string) => {
    setError(null);
    setStatus(null);
    startTransition(async () => {
      const response = await fetch("/api/admin/trial-applications/promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const payload = await readJsonResponse<{ ok?: boolean; message?: string }>(response);
      if (!response.ok || !payload.ok) {
        setError(payload.message ?? "Terfi işlemi başarısız.");
        return;
      }

      setStatus("Bekleme sırasından terfi işlemi tamamlandı.");
      await load();
    });
  };

  return (
    <div className="grid gap-6">
      <section className="panel-card grid gap-4">
        <h1 className="text-2xl font-bold tracking-[-0.02em]">Branş Kontenjan Yönetimi</h1>
        <div className="grid gap-3">
          {branches.map((branch) => {
            const draft = drafts[branch.id] ?? { value: "", waitingEnabled: true };
            return (
              <article key={branch.id} className="rounded-xl border border-[var(--border)] p-4">
                <p className="text-base font-semibold">{branch.name}</p>
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <label className="grid gap-1">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">Aktif Kontenjan</span>
                    <input
                      value={draft.value}
                      onChange={(event) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [branch.id]: { ...draft, value: event.target.value },
                        }))
                      }
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
                      placeholder="Sınırsız"
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.waitingEnabled}
                      onChange={(event) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [branch.id]: { ...draft, waitingEnabled: event.target.checked },
                        }))
                      }
                    />
                    Bekleme listesi açık
                  </label>
                  <Button size="sm" onClick={() => saveCapacity(branch.id)} disabled={isPending}>
                    Kaydet
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="panel-card grid gap-4">
        <h2 className="text-xl font-semibold">Bekleme Listesi</h2>
        {waitlist.length ? (
          <div className="grid gap-2">
            {waitlist.map((item) => (
              <article key={item.id} className="rounded-xl border border-[var(--border)] px-3 py-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{item.fullName}</p>
                    <p className="text-sm text-[var(--muted)]">
                      Veli: {item.guardianName} | Branş: {item.branchInterest} | Sıra: {item.queuePosition ?? "-"}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => promote(item.id)} disabled={isPending}>
                    Sıradan Al
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--muted)]">Bekleme listesinde kayıt bulunmuyor.</p>
        )}
      </section>

      {status ? <p className="text-sm text-emerald-700">{status}</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
