import type { NextRequest } from "next/server";

import { env } from "@/lib/env";

export function hasValidInternalToken(request: NextRequest) {
  if (!env.INTERNAL_CRON_TOKEN) return false;
  const bearer = request.headers.get("authorization");
  const bearerToken = bearer?.startsWith("Bearer ") ? bearer.slice("Bearer ".length) : null;
  const token =
    request.headers.get("x-internal-token") ??
    request.headers.get("x-cron-token") ??
    bearerToken;
  return token === env.INTERNAL_CRON_TOKEN;
}
