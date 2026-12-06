"use client";

type TrackInput = {
  eventType: string;
  path?: string;
  referrer?: string | null;
  pageUrl?: string;
  metadata?: Record<string, unknown>;
};

const ANON_KEY = "lmzsk_anon_id";
const SESSION_KEY = "lmzsk_session_id";

function ensureAnonId() {
  const existing = window.localStorage.getItem(ANON_KEY);
  if (existing) return existing;
  const created = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
  window.localStorage.setItem(ANON_KEY, created);
  return created;
}

function ensureSessionId() {
  const existing = window.sessionStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const created = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
  window.sessionStorage.setItem(SESSION_KEY, created);
  return created;
}

export async function trackAnalyticsEvent(input: TrackInput) {
  if (typeof window === "undefined") return;

  const anonId = ensureAnonId();
  const sessionId = ensureSessionId();

  await fetch("/api/analytics/collect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventType: input.eventType,
      path: input.path,
      referrer: input.referrer,
      pageUrl: input.pageUrl ?? window.location.href,
      anonId,
      sessionId,
      metadata: input.metadata,
    }),
    keepalive: true,
  }).catch(() => undefined);
}
